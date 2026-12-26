const crypto = require('crypto');
const admin = require('firebase-admin');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const Razorpay = require('razorpay');

admin.initializeApp();
const db = admin.firestore();

const RAZORPAY_KEY_ID = defineSecret('RAZORPAY_KEY_ID');
const RAZORPAY_KEY_SECRET = defineSecret('RAZORPAY_KEY_SECRET');

function generateIds() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return {
    orderId: `AVR-${y}${m}${d}-${rand}`,
    billNumber: `BILL-${y}${m}${d}-${rand}`,
  };
}

async function computeTrustedOrderTotals(items, couponCode) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new HttpsError('invalid-argument', 'Cart items are required.');
  }

  let mrpTotal = 0;
  let subtotal = 0;
  const resolvedItems = [];

  for (const rawItem of items) {
    const productId = String(rawItem.productId || '');
    const quantity = Number(rawItem.quantity || 0);
    if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      throw new HttpsError('invalid-argument', 'Invalid item quantity.');
    }

    const prodSnap = await db.collection('products').doc(productId).get();
    if (!prodSnap.exists) {
      throw new HttpsError('not-found', `Product ${productId} not found in catalog.`);
    }

    const prod = prodSnap.data();
    if (prod.available === false || Number(prod.stock || 0) < quantity) {
      throw new HttpsError('failed-precondition', `Insufficient stock for ${prod.name}.`);
    }

    const mrp = Number(prod.price);
    const unitPrice = Number(prod.discountedPrice ?? prod.price);
    mrpTotal += mrp * quantity;
    subtotal += unitPrice * quantity;

    resolvedItems.push({
      productId,
      name: prod.name,
      brand: prod.brand || '',
      categoryId: prod.categoryId || '',
      weight: prod.weight || prod.unit || '',
      mrp,
      unitPrice,
      quantity,
      collected: false,
    });
  }

  let discount = 0;
  let appliedCoupon = null;
  if (couponCode) {
    const code = String(couponCode).trim().toUpperCase();
    const coupSnap = await db.collection('coupons').doc(code).get();
    if (coupSnap.exists) {
      const coup = coupSnap.data();
      if (coup.active !== false && (!coup.minOrder || subtotal >= Number(coup.minOrder))) {
        discount =
          coup.type === 'percent'
            ? Math.round((subtotal * Number(coup.value)) / 100)
            : Math.min(subtotal, Number(coup.value));
        appliedCoupon = code;
      }
    }
  }

  // Store pickup only — zero delivery fee
  const totalAmount = Math.max(0, subtotal - discount);

  return {
    resolvedItems,
    mrpTotal,
    subtotal,
    itemSavings: Math.max(0, mrpTotal - subtotal),
    discount,
    totalAmount,
    appliedCoupon,
  };
}

exports.createCodOrder = onCall({ region: 'asia-south1' }, async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Sign in to place a store pickup order.');
  }

  const { customerName, phone, pickupSlot, pickupStore, notes, couponCode, items } =
    request.data || {};

  if (!customerName || !phone) {
    throw new HttpsError('invalid-argument', 'Customer name and mobile number are required.');
  }

  const totals = await computeTrustedOrderTotals(items, couponCode);
  const { orderId, billNumber } = generateIds();
  const userId = request.auth.uid;

  await db.runTransaction(async (tx) => {
    for (const item of totals.resolvedItems) {
      const prodRef = db.collection('products').doc(item.productId);
      const prodDoc = await tx.get(prodRef);
      const currentStock = Number(prodDoc.data()?.stock || 0);
      if (currentStock < item.quantity) {
        throw new HttpsError('failed-precondition', `${item.name} is out of stock.`);
      }
      const nextStock = currentStock - item.quantity;
      tx.update(prodRef, { stock: nextStock, available: nextStock > 0 });
    }

    tx.set(db.collection('orders').doc(orderId), {
      id: orderId,
      billNumber,
      userId,
      customerName: String(customerName).trim(),
      phone: String(phone).trim(),
      fulfillmentType: 'store_pickup',
      pickupStore: String(pickupStore || 'AVRION Flagship Store'),
      pickupSlot: String(pickupSlot || 'Today • 4:00 PM – 6:00 PM'),
      notes: String(notes || '').trim(),
      items: totals.resolvedItems,
      mrpTotal: totals.mrpTotal,
      subtotal: totals.subtotal,
      itemSavings: totals.itemSavings,
      discount: totals.discount,
      totalAmount: totals.totalAmount,
      couponCode: totals.appliedCoupon,
      paymentMethod: 'cash_at_store',
      paymentStatus: 'pending_store_cash',
      status: 'new_order',
      billPrepared: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    tx.set(db.collection('notifications').doc(), {
      userId,
      orderId,
      title: `New Store Pickup Order ${orderId}`,
      message: `Your Cash at Store order (${totals.resolvedItems.length} items, Bill #${billNumber}) has reached our store team.`,
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });

  return { orderId, billNumber, totalAmount: totals.totalAmount };
});

exports.createRazorpayOrder = onCall(
  { region: 'asia-south1', secrets: [RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET] },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Sign in to initiate online payment.');
    }

    const { customerName, phone, pickupSlot, pickupStore, notes, couponCode, items } =
      request.data || {};

    if (!customerName || !phone) {
      throw new HttpsError('invalid-argument', 'Customer name and mobile number are required.');
    }

    const totals = await computeTrustedOrderTotals(items, couponCode);
    const { orderId, billNumber } = generateIds();
    const amountPaise = Math.round(totals.totalAmount * 100);

    const razorpay = new Razorpay({
      key_id: RAZORPAY_KEY_ID.value(),
      key_secret: RAZORPAY_KEY_SECRET.value(),
    });

    const rzpOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: orderId,
      notes: {
        avrionOrderId: orderId,
        billNumber,
        userId: request.auth.uid,
      },
    });

    await db.collection('orders').doc(orderId).set({
      id: orderId,
      billNumber,
      userId: request.auth.uid,
      customerName: String(customerName).trim(),
      phone: String(phone).trim(),
      fulfillmentType: 'store_pickup',
      pickupStore: String(pickupStore || 'AVRION Flagship Store'),
      pickupSlot: String(pickupSlot || 'Today • 4:00 PM – 6:00 PM'),
      notes: String(notes || '').trim(),
      items: totals.resolvedItems,
      mrpTotal: totals.mrpTotal,
      subtotal: totals.subtotal,
      itemSavings: totals.itemSavings,
      discount: totals.discount,
      totalAmount: totals.totalAmount,
      couponCode: totals.appliedCoupon,
      paymentMethod: 'pay_online',
      paymentStatus: 'awaiting_verification',
      razorpayOrderId: rzpOrder.id,
      status: 'awaiting_payment',
      billPrepared: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return {
      orderId,
      billNumber,
      razorpayOrderId: rzpOrder.id,
      amountPaise,
      currency: 'INR',
    };
  }
);

exports.verifyRazorpayPayment = onCall(
  { region: 'asia-south1', secrets: [RAZORPAY_KEY_SECRET] },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Authentication required.');
    }

    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      request.data || {};

    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      throw new HttpsError('invalid-argument', 'Missing Razorpay verification fields.');
    }

    const orderRef = db.collection('orders').doc(orderId);
    const orderSnap = await orderRef.get();
    if (!orderSnap.exists) {
      throw new HttpsError('not-found', 'Order does not exist.');
    }

    const orderData = orderSnap.data();
    if (orderData.userId !== request.auth.uid) {
      throw new HttpsError('permission-denied', 'Order does not belong to current user.');
    }

    if (orderData.razorpayOrderId !== razorpay_order_id) {
      throw new HttpsError('invalid-argument', 'Razorpay order ID mismatch.');
    }

    const expectedSignature = crypto
      .createHmac('sha256', RAZORPAY_KEY_SECRET.value())
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuf = Buffer.from(razorpay_signature, 'utf8');
    const expBuf = Buffer.from(expectedSignature, 'utf8');
    const valid = sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);

    if (!valid) {
      await orderRef.update({
        paymentStatus: 'verification_failed',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      throw new HttpsError('permission-denied', 'Invalid Razorpay payment signature.');
    }

    await db.runTransaction(async (tx) => {
      for (const item of orderData.items || []) {
        const prodRef = db.collection('products').doc(item.productId);
        const prodDoc = await tx.get(prodRef);
        const currentStock = Number(prodDoc.data()?.stock || 0);
        const nextStock = Math.max(0, currentStock - item.quantity);
        tx.update(prodRef, { stock: nextStock, available: nextStock > 0 });
      }

      tx.update(orderRef, {
        paymentStatus: 'paid',
        razorpayPaymentId: razorpay_payment_id,
        status: 'new_order',
        paidAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      tx.set(db.collection('notifications').doc(), {
        userId: orderData.userId,
        orderId,
        title: `Online Payment Verified • ${orderId}`,
        message: `Your payment was verified. Bill #${orderData.billNumber} has been sent to our store pickup counter.`,
        read: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    });

    return { verified: true, orderId, billNumber: orderData.billNumber };
  }
);
