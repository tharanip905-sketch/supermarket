import { create } from 'zustand';
import {
  DEMO_BANNERS,
  DEMO_CATEGORIES,
  DEMO_COUPONS,
  DEMO_PRODUCTS,
} from '../data/demoCatalog';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';

const CART_STORAGE_KEY = 'nexora_cart_v1';
const WISHLIST_STORAGE_KEY = 'nexora_wishlist_v1';
const RECENT_STORAGE_KEY = 'nexora_recent_v1';

function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

async function syncCartToFirestore(uid, items, appliedCouponCode) {
  if (!isFirebaseConfigured || !db || !uid) return;
  try {
    await setDoc(
      doc(db, 'carts', uid),
      {
        userId: uid,
        items,
        appliedCouponCode: appliedCouponCode || null,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    console.warn('Cart sync warning:', err?.message);
  }
}

async function syncWishlistToFirestore(uid, wishlistIds) {
  if (!isFirebaseConfigured || !db || !uid) return;
  try {
    await setDoc(
      doc(db, 'wishlists', uid),
      {
        userId: uid,
        productIds: wishlistIds,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    console.warn('Wishlist sync warning:', err?.message);
  }
}

export const useStore = create((set, get) => ({
  // Auth
  user: null,
  userProfile: null,
  isAdmin: false,
  authLoading: true,

  // Catalog (defaults to clearly-labeled demo inventory until live Firestore data loads)
  products: DEMO_PRODUCTS,
  categories: DEMO_CATEGORIES,
  coupons: DEMO_COUPONS,
  banners: DEMO_BANNERS,
  usingDemoCatalog: true,
  catalogLoading: false,

  // Cart & Wishlist & Recently Viewed
  cartItems: readJsonStorage(CART_STORAGE_KEY, []),
  appliedCoupon: null,
  deliveryMethod: 'standard', // 'standard' | 'express'
  cartOpen: false,
  wishlistIds: readJsonStorage(WISHLIST_STORAGE_KEY, []),
  recentlyViewedIds: readJsonStorage(RECENT_STORAGE_KEY, []),

  // UI Toasts, Location & Search
  toasts: [],
  unreadNotifications: 0,
  deliveryLocation: readJsonStorage('avrion_location_v1', 'Chennai, TN • 600001'),

  setDeliveryLocation: (deliveryLocation) => {
    writeJsonStorage('avrion_location_v1', deliveryLocation);
    set({ deliveryLocation });
  },

  setAuthState: ({ user, userProfile, isAdmin, authLoading }) =>
    set({
      user: user ?? null,
      userProfile: userProfile ?? null,
      isAdmin: Boolean(isAdmin),
      authLoading: Boolean(authLoading),
    }),

  setCatalogData: ({ products, categories, coupons, banners, usingDemoCatalog }) =>
    set((state) => ({
      products: products?.length ? products : state.products,
      categories: categories?.length ? categories : state.categories,
      coupons: coupons?.length ? coupons : state.coupons,
      banners: banners?.length ? banners : state.banners,
      usingDemoCatalog: Boolean(usingDemoCatalog),
      catalogLoading: false,
    })),

  setCatalogLoading: (catalogLoading) => set({ catalogLoading }),

  setUnreadNotifications: (count) => set({ unreadNotifications: count }),

  addToast: ({ type = 'info', title, message }) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((state) => ({
      toasts: [...state.toasts, { id, type, title, message }],
    }));
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, 3800);
  },

  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  setCartOpen: (cartOpen) => set({ cartOpen }),

  setDeliveryMethod: (deliveryMethod) => set({ deliveryMethod }),

  hydrateUserCartAndWishlist: (remoteCartItems, remoteCouponCode, remoteWishlistIds) => {
    const localCart = get().cartItems;
    const mergedMap = new Map();
    [...(remoteCartItems || []), ...localCart].forEach((item) => {
      if (!item?.productId) return;
      const existing = mergedMap.get(item.productId);
      if (existing) {
        mergedMap.set(item.productId, {
          ...existing,
          quantity: Math.min(existing.stock || 99, Math.max(existing.quantity, item.quantity)),
        });
      } else {
        mergedMap.set(item.productId, item);
      }
    });
    const mergedCart = Array.from(mergedMap.values());
    const mergedWishlist = Array.from(
      new Set([...(remoteWishlistIds || []), ...get().wishlistIds])
    );

    const matchedCoupon = remoteCouponCode
      ? get().coupons.find((c) => c.code === remoteCouponCode && c.active !== false) || null
      : get().appliedCoupon;

    writeJsonStorage(CART_STORAGE_KEY, mergedCart);
    writeJsonStorage(WISHLIST_STORAGE_KEY, mergedWishlist);

    set({
      cartItems: mergedCart,
      wishlistIds: mergedWishlist,
      appliedCoupon: matchedCoupon,
    });
  },

  addToCart: (product, quantity = 1) => {
    if (!product || product.stock <= 0) {
      get().addToast({
        type: 'error',
        title: 'Out of Stock',
        message: 'This item is currently unavailable.',
      });
      return;
    }

    const current = get().cartItems;
    const existingIndex = current.findIndex((i) => i.productId === product.id);
    const maxStock = product.stock ?? 50;
    let updated;

    if (existingIndex >= 0) {
      const nextQty = Math.min(maxStock, current[existingIndex].quantity + quantity);
      updated = current.map((item, idx) =>
        idx === existingIndex ? { ...item, quantity: nextQty } : item
      );
    } else {
      updated = [
        ...current,
        {
          productId: product.id,
          name: product.name,
          brand: product.brand,
          categoryId: product.categoryId,
          image: product.image || product.gallery?.[0],
          price: product.price,
          discountedPrice: product.discountedPrice ?? product.price,
          stock: maxStock,
          unit: product.unit || '',
          quantity: Math.min(maxStock, Math.max(1, quantity)),
        },
      ];
    }

    writeJsonStorage(CART_STORAGE_KEY, updated);
    set({ cartItems: updated });
    syncCartToFirestore(get().user?.uid, updated, get().appliedCoupon?.code);

    get().addToast({
      type: 'success',
      title: 'Added to Cart',
      message: `${product.name} (${quantity}x) added to your bag.`,
    });
  },

  updateCartQty: (productId, quantity) => {
    const current = get().cartItems;
    const updated =
      quantity <= 0
        ? current.filter((i) => i.productId !== productId)
        : current.map((i) =>
            i.productId === productId
              ? { ...i, quantity: Math.min(i.stock || 50, Math.max(1, quantity)) }
              : i
          );

    writeJsonStorage(CART_STORAGE_KEY, updated);
    set({ cartItems: updated });
    syncCartToFirestore(get().user?.uid, updated, get().appliedCoupon?.code);
  },

  removeFromCart: (productId) => {
    const updated = get().cartItems.filter((i) => i.productId !== productId);
    writeJsonStorage(CART_STORAGE_KEY, updated);
    set({ cartItems: updated });
    syncCartToFirestore(get().user?.uid, updated, get().appliedCoupon?.code);
  },

  clearCart: () => {
    writeJsonStorage(CART_STORAGE_KEY, []);
    set({ cartItems: [], appliedCoupon: null });
    syncCartToFirestore(get().user?.uid, [], null);
  },

  applyCouponCode: (rawCode) => {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) return { ok: false, message: 'Enter a coupon code.' };

    const coupon = get().coupons.find(
      (c) => c.code?.toUpperCase() === code && c.active !== false
    );
    if (!coupon) {
      return { ok: false, message: `Coupon "${code}" is invalid or expired.` };
    }

    const subtotal = get().cartItems.reduce(
      (sum, item) => sum + (item.discountedPrice ?? item.price) * item.quantity,
      0
    );

    if (coupon.minOrder && subtotal < coupon.minOrder) {
      return {
        ok: false,
        message: `Add ₹${coupon.minOrder - subtotal} more to unlock ${coupon.code}.`,
      };
    }

    set({ appliedCoupon: coupon });
    syncCartToFirestore(get().user?.uid, get().cartItems, coupon.code);
    return { ok: true, message: `${coupon.code} applied (${coupon.label}).` };
  },

  removeCoupon: () => {
    set({ appliedCoupon: null });
    syncCartToFirestore(get().user?.uid, get().cartItems, null);
  },

  toggleWishlist: (productId, productName) => {
    const current = get().wishlistIds;
    const exists = current.includes(productId);
    const updated = exists
      ? current.filter((id) => id !== productId)
      : [productId, ...current];

    writeJsonStorage(WISHLIST_STORAGE_KEY, updated);
    set({ wishlistIds: updated });
    syncWishlistToFirestore(get().user?.uid, updated);

    get().addToast({
      type: exists ? 'info' : 'success',
      title: exists ? 'Removed from Wishlist' : 'Saved to Wishlist',
      message: productName || (exists ? 'Item removed.' : 'Item saved.'),
    });
  },

  trackRecentlyViewed: (productId) => {
    if (!productId) return;
    const current = get().recentlyViewedIds.filter((id) => id !== productId);
    const updated = [productId, ...current].slice(0, 8);
    writeJsonStorage(RECENT_STORAGE_KEY, updated);
    set({ recentlyViewedIds: updated });
  },

  getCartSummary: () => {
    const { cartItems, appliedCoupon, deliveryMethod } = get();
    const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cartItems.reduce(
      (sum, item) => sum + (item.discountedPrice ?? item.price) * item.quantity,
      0
    );

    let discount = 0;
    if (appliedCoupon && (!appliedCoupon.minOrder || subtotal >= appliedCoupon.minOrder)) {
      if (appliedCoupon.type === 'percent') {
        discount = Math.round((subtotal * appliedCoupon.value) / 100);
      } else {
        discount = Math.min(subtotal, appliedCoupon.value);
      }
    }

    const afterDiscount = Math.max(0, subtotal - discount);
    let deliveryFee = 0;
    if (cartItems.length > 0) {
      if (deliveryMethod === 'express') {
        deliveryFee = afterDiscount >= 1999 ? 79 : 149;
      } else {
        deliveryFee = afterDiscount >= 999 ? 0 : 79;
      }
    }

    const total = afterDiscount + deliveryFee;
    return { itemCount, subtotal, discount, deliveryFee, total };
  },
}));
