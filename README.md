# AVRION SUPERMARKET — Your Everyday Supermarket E-Commerce Platform

A production-ready online supermarket platform built with **React**, **Vite**, **Tailwind CSS**, **Framer Motion**, **Zustand**, **Firebase (Auth, Firestore, Storage, Cloud Functions)**, and **Razorpay Test Mode** server-verified payments.

---

## Features Implemented

- **Modern Supermarket UI**: Fresh emerald green, soft cream, warm white, and orange/yellow supermarket palette with crisp product & category photography.
- **13 Dedicated Product Categories**: Fruits, Vegetables, Rice Dal & Pulses, Atta Flour & Grains, Oil & Ghee, Dairy Products, Bakery Products, Snacks & Biscuits, Chocolates & Sweets, Beverages, Personal Care, Household Cleaning, and Home & Kitchen.
- **Search, Filter & Sort**: Live search suggestion dropdown (products, categories, brands), price slider, category filter, minimum rating filter, in-stock filter, and sorting by popularity, price, rating, and newest.
- **Product Details**: Multi-angle gallery, discount calculation, stock indicators, quantity selector, Add to Cart, Buy Now, Wishlist toggle, customer reviews, and related products.
- **Cart & Wishlist**: Persistent cart and wishlist synced to `localStorage` and Firestore (`carts` / `wishlists`) for signed-in users, coupon code engine (`AVRION10`, `GOLD20`, `FRESH150`), and delivery threshold progress.
- **Firebase Auth & Customer Dashboard**: Email/password signup & login, Google OAuth, password reset, email verification, profile editing, saved address book, order history, live order tracking (`processing` → `packed` → `shipped` → `delivered`), recently viewed products, and notifications.
- **Server-Verified Checkout**: Cash on Delivery (`createCodOrder`) and Razorpay Test Mode (`createRazorpayOrder` + HMAC-SHA256 `verifyRazorpayPayment`) implemented in Firebase Cloud Functions—never marking orders paid client-side.
- **Role-Based Admin Console (`/admin`)**: Overview KPI cards, category sales breakdown, low-stock alerts, product CRUD + Firebase Storage image upload, category/coupon/banner management, order status updates with automatic customer notifications, and one-click Demo Catalog seeding.

---

## Local Setup

1. **Install frontend dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and fill in your Firebase Web SDK keys and Razorpay Test Key ID:
   ```bash
   cp .env.example .env
   ```

3. **Run development server**:
   ```bash
   npm run dev
   ```

---

## Firebase & Razorpay Setup

1. **Deploy Firestore & Storage rules**:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```

2. **Install & deploy Cloud Functions**:
   ```bash
   cd functions && npm install && cd ..
   firebase functions:secrets:set RAZORPAY_KEY_ID
   firebase functions:secrets:set RAZORPAY_KEY_SECRET
   firebase deploy --only functions
   ```

3. **Provisioning an Admin Account (Securely)**:
   There is intentionally **no public admin registration route**. Grant admin access via the Firebase Admin SDK (or Firebase Console by setting `role: "admin"` on `users/{uid}` and custom claim `{ admin: true }`):
   ```js
   // Run once via a secure local admin script with service account credentials
   await admin.auth().setCustomUserClaims(uid, { admin: true });
   await admin.firestore().collection('users').doc(uid).set({ role: 'admin' }, { merge: true });
   ```
   Once signed in as an admin, open `/admin` and click **Seed Demo Catalog** to populate the 13 categories, sample products, coupons, and banners into Firestore.

---

## Deployment (GitHub & Vercel)

1. Push the repository to GitHub (`.env` is excluded via `.gitignore`).
2. Import the repository in **Vercel**:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Add all `VITE_*` variables from `.env.example` in Vercel Project Settings → Environment Variables.
3. `vercel.json` is preconfigured with SPA rewrites so React Router routes (`/category/*`, `/product/*`, `/admin`, etc.) resolve cleanly.
