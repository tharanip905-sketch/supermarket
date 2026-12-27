import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured } from './lib/firebase';
import { useStore } from './store/useStore';
import {
  fetchUserWorkspaceData,
  loadStorefrontCatalog,
} from './services/storeService';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import MobileBottomNav from './components/MobileBottomNav';
import ToastContainer from './components/ToastContainer';
import ProtectedRoute from './components/ProtectedRoute';

const HomePage = lazy(() => import('./pages/HomePage'));
const ShopPage = lazy(() => import('./pages/ShopPage'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const WishlistPage = lazy(() => import('./pages/WishlistPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const TrackOrderPage = lazy(() => import('./pages/TrackOrderPage'));
const CustomerDashboardPage = lazy(() => import('./pages/CustomerDashboardPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const LoginPage = lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.LoginPage }))
);
const SignupPage = lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.SignupPage }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PageLoader() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-24 text-center">
      <div className="inline-flex items-center gap-3 bg-white border border-slate-200 shadow-card px-5 py-3 rounded-2xl text-xs font-semibold text-slate-700">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-ping" />
        Loading AVRION SUPERMARKET...
      </div>
    </div>
  );
}

export default function App() {
  const setAuthState = useStore((s) => s.setAuthState);
  const setCatalogData = useStore((s) => s.setCatalogData);
  const setCatalogLoading = useStore((s) => s.setCatalogLoading);
  const hydrateUserCartAndWishlist = useStore((s) => s.hydrateUserCartAndWishlist);
  const setUnreadNotifications = useStore((s) => s.setUnreadNotifications);

  useEffect(() => {
    let active = true;
    setCatalogLoading(true);
    loadStorefrontCatalog().then((catalog) => {
      if (active) setCatalogData(catalog);
    });
    return () => {
      active = false;
    };
  }, [setCatalogData, setCatalogLoading]);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthState({ user: null, userProfile: null, isAdmin: false, authLoading: false });
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setAuthState({ user: null, userProfile: null, isAdmin: false, authLoading: false });
        setUnreadNotifications(0);
        return;
      }

      try {
        const [tokenResult, workspace] = await Promise.all([
          firebaseUser.getIdTokenResult(),
          fetchUserWorkspaceData(firebaseUser.uid),
        ]);

        const hasAdminClaim = Boolean(tokenResult?.claims?.admin);
        const hasAdminRole = workspace.profile?.role === 'admin';

        setAuthState({
          user: firebaseUser,
          userProfile: workspace.profile,
          isAdmin: hasAdminClaim || hasAdminRole,
          authLoading: false,
        });

        hydrateUserCartAndWishlist(
          workspace.cart?.items,
          workspace.cart?.appliedCouponCode,
          workspace.wishlist?.productIds
        );

        setUnreadNotifications(
          (workspace.notifications || []).filter((n) => !n.read).length
        );
      } catch {
        setAuthState({
          user: firebaseUser,
          userProfile: null,
          isAdmin: false,
          authLoading: false,
        });
      }
    });

    return () => unsubscribe();
  }, [setAuthState, hydrateUserCartAndWishlist, setUnreadNotifications]);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col pb-16 md:pb-0 overflow-x-clip">
        <Navbar />
        <main className="flex-1">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/category/:categoryId" element={<CategoryPage />} />
              <Route path="/product/:productId" element={<ProductDetailPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/track-order" element={<TrackOrderPage />} />
              <Route path="/track-order/:orderId" element={<TrackOrderPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <CustomerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
        <MobileBottomNav />
        <CartDrawer />
        <ToastContainer />
      </div>
    </BrowserRouter>
  );
}
