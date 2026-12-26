import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  addDoc,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, functions, isFirebaseConfigured, storage } from '../lib/firebase';
import {
  DEMO_BANNERS,
  DEMO_CATEGORIES,
  DEMO_COUPONS,
  DEMO_PRODUCTS,
} from '../data/demoCatalog';
import { buildProductGallery } from '../utils/productArt';

export async function loadStorefrontCatalog() {
  if (!isFirebaseConfigured || !db) {
    return {
      products: DEMO_PRODUCTS,
      categories: DEMO_CATEGORIES,
      coupons: DEMO_COUPONS,
      banners: DEMO_BANNERS,
      usingDemoCatalog: true,
    };
  }

  try {
    const [prodSnap, catSnap, coupSnap, banSnap] = await Promise.all([
      getDocs(collection(db, 'products')),
      getDocs(collection(db, 'categories')),
      getDocs(collection(db, 'coupons')),
      getDocs(collection(db, 'banners')),
    ]);

    const products = prodSnap.docs.map((d) => {
      const data = d.data();
      const gallery = data.gallery?.length
        ? data.gallery
        : data.image
        ? [data.image]
        : buildProductGallery({ ...data, id: d.id });
      return { id: d.id, ...data, gallery, image: data.image || gallery[0] };
    });

    const categories = catSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const coupons = coupSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const banners = banSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const hasLiveProducts = products.length > 0;

    return {
      products: hasLiveProducts ? products : DEMO_PRODUCTS,
      categories: categories.length ? categories : DEMO_CATEGORIES,
      coupons: coupons.length ? coupons : DEMO_COUPONS,
      banners: banners.length ? banners : DEMO_BANNERS,
      usingDemoCatalog: !hasLiveProducts,
    };
  } catch (err) {
    console.warn('Failed to fetch Firestore catalog, using demo fallback:', err?.message);
    return {
      products: DEMO_PRODUCTS,
      categories: DEMO_CATEGORIES,
      coupons: DEMO_COUPONS,
      banners: DEMO_BANNERS,
      usingDemoCatalog: true,
    };
  }
}

export async function fetchUserWorkspaceData(uid) {
  if (!isFirebaseConfigured || !db || !uid) {
    return { profile: null, cart: null, wishlist: null, notifications: [] };
  }

  const [profileSnap, cartSnap, wishSnap, notifSnap] = await Promise.all([
    getDoc(doc(db, 'users', uid)),
    getDoc(doc(db, 'carts', uid)),
    getDoc(doc(db, 'wishlists', uid)),
    getDocs(
      query(
        collection(db, 'notifications'),
        where('userId', '==', uid),
        orderBy('createdAt', 'desc'),
        limit(20)
      )
    ).catch(() => ({ docs: [] })),
  ]);

  return {
    profile: profileSnap.exists() ? { id: profileSnap.id, ...profileSnap.data() } : null,
    cart: cartSnap.exists() ? cartSnap.data() : null,
    wishlist: wishSnap.exists() ? wishSnap.data() : null,
    notifications: notifSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
  };
}

export async function saveUserProfile(uid, updates) {
  if (!isFirebaseConfigured || !db || !uid) {
    throw new Error('Firebase is not configured.');
  }
  await setDoc(
    doc(db, 'users', uid),
    { ...updates, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

export async function fetchUserOrders(uid) {
  if (!isFirebaseConfigured || !db || !uid) return [];
  const snap = await getDocs(
    query(
      collection(db, 'orders'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc')
    )
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function fetchOrderById(orderId) {
  if (!isFirebaseConfigured || !db || !orderId) return null;
  const snap = await getDoc(doc(db, 'orders', orderId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function fetchProductReviews(productId) {
  if (!isFirebaseConfigured || !db || !productId) return [];
  const snap = await getDocs(
    query(
      collection(db, 'reviews'),
      where('productId', '==', productId),
      orderBy('createdAt', 'desc')
    )
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function submitProductReview({ productId, userId, userName, rating, comment }) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Configure Firebase to submit live product reviews.');
  }
  const refDoc = await addDoc(collection(db, 'reviews'), {
    productId,
    userId,
    userName,
    rating: Number(rating),
    comment: String(comment).trim(),
    createdAt: serverTimestamp(),
  });
  return refDoc.id;
}

export async function submitOrderFeedback(payload) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Configure Firebase to submit order feedback.');
  }
  const refDoc = await addDoc(collection(db, 'feedback'), {
    ...payload,
    createdAt: serverTimestamp(),
  });
  return refDoc.id;
}

export async function fetchOrderFeedback(orderId) {
  if (!isFirebaseConfigured || !db || !orderId) return null;
  const snap = await getDocs(
    query(collection(db, 'feedback'), where('orderId', '==', orderId), limit(1))
  );
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() };
}

export async function markNotificationRead(notificationId) {
  if (!isFirebaseConfigured || !db || !notificationId) return;
  await updateDoc(doc(db, 'notifications', notificationId), { read: true });
}

// ---------- Cloud Function Payment & Order Endpoints ----------

export async function createCodOrderOnServer(payload) {
  if (!isFirebaseConfigured || !functions) {
    throw new Error(
      'Firebase Cloud Functions are not configured. Set VITE_FIREBASE_* env vars and deploy Cloud Functions.'
    );
  }
  const fn = httpsCallable(functions, 'createCodOrder');
  const res = await fn(payload);
  return res.data;
}

export async function createRazorpayOrderOnServer(payload) {
  if (!isFirebaseConfigured || !functions) {
    throw new Error(
      'Firebase Cloud Functions are not configured. Set VITE_FIREBASE_* env vars and deploy Cloud Functions.'
    );
  }
  const fn = httpsCallable(functions, 'createRazorpayOrder');
  const res = await fn(payload);
  return res.data;
}

export async function verifyRazorpayPaymentOnServer(payload) {
  if (!isFirebaseConfigured || !functions) {
    throw new Error('Firebase Cloud Functions are not configured.');
  }
  const fn = httpsCallable(functions, 'verifyRazorpayPayment');
  const res = await fn(payload);
  return res.data;
}

// ---------- Admin Services ----------

export async function fetchAdminOverviewData() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  const [prodSnap, catSnap, orderSnap, userSnap, couponSnap, bannerSnap, feedbackSnap] = await Promise.all([
    getDocs(collection(db, 'products')),
    getDocs(collection(db, 'categories')),
    getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc'))),
    getDocs(collection(db, 'users')),
    getDocs(collection(db, 'coupons')),
    getDocs(collection(db, 'banners')),
    getDocs(query(collection(db, 'feedback'), orderBy('createdAt', 'desc'))).catch(() => ({ docs: [] })),
  ]);

  return {
    products: prodSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    categories: catSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    orders: orderSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    customers: userSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    coupons: couponSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    banners: bannerSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    feedback: feedbackSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
  };
}

export async function uploadAssetToStorage(file, folder = 'products') {
  if (!isFirebaseConfigured || !storage) {
    throw new Error('Firebase Storage is not configured.');
  }
  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const storageRef = ref(storage, `${folder}/${safeName}`);
  await uploadBytes(storageRef, file);
  return await getDownloadURL(storageRef);
}

export async function upsertProductAdmin(productId, data) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured.');
  const payload = {
    ...data,
    updatedAt: serverTimestamp(),
  };
  if (data.price !== undefined || data.discountedPrice !== undefined) {
    payload.priceUpdatedAt = serverTimestamp();
    payload.priceStatus = data.priceStatus || 'verified';
  }
  if (productId) {
    await setDoc(doc(db, 'products', productId), payload, { merge: true });
    return productId;
  }
  const created = await addDoc(collection(db, 'products'), {
    ...payload,
    rating: data.rating ?? 4.8,
    reviewCount: data.reviewCount ?? 0,
    popularity: data.popularity ?? 80,
    createdAt: serverTimestamp(),
  });
  return created.id;
}

export async function bulkUpdateProductPricesAdmin(priceUpdates) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured.');
  if (!Array.isArray(priceUpdates) || priceUpdates.length === 0) return 0;

  // Firestore batch limit is 500 writes
  let updatedCount = 0;
  for (let i = 0; i < priceUpdates.length; i += 400) {
    const chunk = priceUpdates.slice(i, i + 400);
    const batch = writeBatch(db);
    for (const item of chunk) {
      if (!item.id) continue;
      const refDoc = doc(db, 'products', item.id);
      const mrp = Number(item.price);
      const sellingPrice = Number(item.discountedPrice ?? item.price);
      const discount = mrp > sellingPrice && mrp > 0 ? Math.round(((mrp - sellingPrice) / mrp) * 100) : 0;
      const updateFields = {
        price: mrp,
        discountedPrice: sellingPrice,
        discount,
        priceStatus: item.priceStatus || 'verified',
        priceUpdatedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (item.weight !== undefined) updateFields.weight = item.weight;
      if (item.unit !== undefined) updateFields.unit = item.unit;
      if (item.stock !== undefined) {
        updateFields.stock = Number(item.stock);
        updateFields.available = Number(item.stock) > 0;
      }
      batch.set(refDoc, updateFields, { merge: true });
      updatedCount++;
    }
    await batch.commit();
  }
  return updatedCount;
}

export async function deleteProductAdmin(productId) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured.');
  await deleteDoc(doc(db, 'products', productId));
}

export async function upsertCategoryAdmin(categoryId, data) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured.');
  await setDoc(
    doc(db, 'categories', categoryId),
    { ...data, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

export async function deleteCategoryAdmin(categoryId) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured.');
  await deleteDoc(doc(db, 'categories', categoryId));
}

export async function updateOrderStatusAdmin(orderId, status, customerUserId, extraUpdates = {}) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured.');
  await updateDoc(doc(db, 'orders', orderId), {
    status,
    ...extraUpdates,
    updatedAt: serverTimestamp(),
  });

  if (customerUserId) {
    const labelMap = {
      new_order: 'New Order',
      accepted: 'Accepted',
      preparing: 'Preparing',
      ready_for_pickup: 'Ready for Pickup',
      completed: 'Completed',
      cancelled: 'Cancelled',
    };
    const readable = labelMap[status] || status;
    await addDoc(collection(db, 'notifications'), {
      userId: customerUserId,
      orderId,
      title: `Order ${orderId}: ${readable}`,
      message:
        status === 'ready_for_pickup'
          ? 'Your order is packed and billed! Please collect it at the AVRION Store Pickup Desk.'
          : `Your order status has been updated to "${readable}".`,
      read: false,
      createdAt: serverTimestamp(),
    });
  }
}

export async function updateOrderFieldsAdmin(orderId, fields) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured.');
  await updateDoc(doc(db, 'orders', orderId), {
    ...fields,
    updatedAt: serverTimestamp(),
  });
}

export async function upsertCouponAdmin(couponCode, data) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured.');
  await setDoc(
    doc(db, 'coupons', couponCode.toUpperCase()),
    { ...data, code: couponCode.toUpperCase(), updatedAt: serverTimestamp() },
    { merge: true }
  );
}

export async function deleteCouponAdmin(couponCode) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured.');
  await deleteDoc(doc(db, 'coupons', couponCode));
}

export async function upsertBannerAdmin(bannerId, data) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured.');
  if (bannerId) {
    await setDoc(
      doc(db, 'banners', bannerId),
      { ...data, updatedAt: serverTimestamp() },
      { merge: true }
    );
    return bannerId;
  }
  const refDoc = await addDoc(collection(db, 'banners'), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return refDoc.id;
}

export async function deleteBannerAdmin(bannerId) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured.');
  await deleteDoc(doc(db, 'banners', bannerId));
}

export async function seedDemoCatalogToFirestore() {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured.');
  for (const cat of DEMO_CATEGORIES) {
    await setDoc(doc(db, 'categories', cat.id), cat, { merge: true });
  }
  for (const prod of DEMO_PRODUCTS) {
    const { isDemo, ...rest } = prod;
    await setDoc(doc(db, 'products', prod.id), { ...rest, isDemo: true }, { merge: true });
  }
  for (const coup of DEMO_COUPONS) {
    await setDoc(doc(db, 'coupons', coup.code), coup, { merge: true });
  }
  for (const ban of DEMO_BANNERS) {
    await setDoc(doc(db, 'banners', ban.id), ban, { merge: true });
  }
}
