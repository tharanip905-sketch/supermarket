const crypto = require('crypto');
const admin = require('firebase-admin');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const Razorpay = require('razorpay');

admin.initializeApp();
const db = admin.firestore();

const RAZORPAY_KEY_ID = defineSecret('RAZORPAY_KEY_ID');
const RAZORPAY_KEY_SECRET = defineSecret('RAZORPAY_KEY_SECRET');

function generateOrderId() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `NXR-${y}${m}${d}-${rand}`;
}

async function computeTrustedOrderTotals(items, deliveryMethod, couponCode) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new HttpsError('invalid-argument', 'Cart items are required.');
  }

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
    if (Number(prod.stock || 0) < quantity) {
      throw new HttpsError('failed-precondition', `Insufficient stock for ${prod.name}.`);
    }

    const mrp = Number(prod.price);
    const unitPrice = Number(prod.discountedPrice ?? prod.price);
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

  const afterDiscount = Math.max(0, subtotal - discount);
  const deliveryFee =
    deliveryMethod === 'express'
      ? afterDiscount >= 1999
        ? 79
        : 149
      : afterDiscount >= 999
      ? 0
      : 79;

  const totalAmount = afterDiscount + deliveryFee;

  return {
    resolvedItems,
    subtotal,
    discount,
    deliveryFee,
    totalAmount,
    appliedCoupon,
  };
}

exports.createCodOrder = onCall({ region: 'asia-south1' }, async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Sign in to place an order.');
  }

  const { customerName, phone, shippingAddress, deliveryMethod, couponCode, items } =
    request.data || {};

  if (!customerName || !phone || !shippingAddress) {
    throw new HttpsError('invalid-argument', 'Customer name, phone, and address are required.');
  }

  const totals = await computeTrustedOrderTotals(items, deliveryMethod, couponCode);
  const orderId = generateOrderId();
  const userId = request.auth.uid;

  await db.runTransaction(async (tx) => {
    for (const item of totals.resolvedItems) {
      const prodRef = db.collection('products').doc(item.productId);
      const prodDoc = await tx.get(prodRef);
      const currentStock = Number(prodDoc.data()?.stock || 0);
      if (currentStock < item.quantity) {
        throw new HttpsError('failed-precondition', `${item.name} is out of stock.`);
      }
      tx.update(prodRef, { stock: currentStock - item.quantity });
    }

    tx.set(db.collection('orders').doc(orderId), {
      id: orderId,
      userId,
      customerName: String(customerName).trim(),
      phone: String(phone).trim(),
      shippingAddress: String(shippingAddress).trim(),
      deliveryMethod: deliveryMethod === 'express' ? 'express' : 'standard',
      items: totals.resolvedItems,
      subtotal: totals.subtotal,
      discount: totals.discount,
      deliveryFee: totals.deliveryFee,
      totalAmount: totals.totalAmount,
      couponCode: totals.appliedCoupon,
      paymentMethod: 'cod',
      paymentStatus: 'pending_cod',
      status: 'processing',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    tx.set(db.collection('notifications').doc(), {
      userId,
      orderId,
      title: `Order ${orderId} Confirmed`,
      message: `Your Cash on Delivery order (${totals.resolvedItems.length} items) is now processing.`,
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });

  return { orderId, totalAmount: totals.totalAmount };
});

exports.createRazorpayOrder = onCall(
  { region: 'asia-south1', secrets: [RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET] },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Sign in to initiate checkout.');
    }

    const { customerName, phone, shippingAddress, deliveryMethod, couponCode, items } =
      request.data || {};

    if (!customerName || !phone || !shippingAddress) {
      throw new HttpsError('invalid-argument', 'Customer name, phone, and address are required.');
    }

    const totals = await computeTrustedOrderTotals(items, deliveryMethod, couponCode);
    const orderId = generateOrderId();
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
        nexoraOrderId: orderId,
        userId: request.auth.uid,
      },
    });

    await db.collection('orders').doc(orderId).set({
      id: orderId,
      userId: request.auth.uid,
      customerName: String(customerName).trim(),
      phone: String(phone).trim(),
      shippingAddress: String(shippingAddress).trim(),
      deliveryMethod: deliveryMethod === 'express' ? 'express' : 'standard',
      items: totals.resolvedItems,
      subtotal: totals.subtotal,
      discount: totals.discount,
      deliveryFee: totals.deliveryFee,
      totalAmount: totals.totalAmount,
      couponCode: totals.appliedCoupon,
      paymentMethod: 'razorpay',
      paymentStatus: 'awaiting_verification',
      razorpayOrderId: rzpOrder.id,
      status: 'awaiting_payment',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return {
      orderId,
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
        tx.update(prodRef, { stock: Math.max(0, currentStock - item.quantity) });
      }

      tx.update(orderRef, {
        paymentStatus: 'paid',
        razorpayPaymentId: razorpay_payment_id,
        status: 'processing',
        paidAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      tx.set(db.collection('notifications').doc(), {
        userId: orderData.userId,
        orderId,
        title: `Payment Verified • ${orderId}`,
        message: 'Your online payment was verified and your order is now processing.',
        read: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    });

    return { verified: true, orderId };
  }
);
