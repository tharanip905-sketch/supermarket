import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Heart,
  User,
  Menu,
  X,
  ShieldCheck,
  Store,
  LogOut,
  Package,
} from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import { useStore } from '../store/useStore';
import { STORE_INFO } from '../utils/format';
import AvrionLogo from './AvrionLogo';
import SearchBar from './SearchBar';
import CategoryNavStrip from './CategoryNavStrip';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const user = useStore((s) => s.user);
  const userProfile = useStore((s) => s.userProfile);
  const isAdmin = useStore((s) => s.isAdmin);
  const categories = useStore((s) => s.categories);
  const cartItems = useStore((s) => s.cartItems);
  const wishlistIds = useStore((s) => s.wishlistIds);
  const unreadNotifications = useStore((s) => s.unreadNotifications);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const addToast = useStore((s) => s.addToast);

  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  async function handleLogout() {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
      addToast({ type: 'info', title: 'Signed out', message: 'See you soon at AVRION Supermarket.' });
      navigate('/');
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      {/* Slim Store Pickup Notice */}
      <div className="bg-emerald-800 text-emerald-50 text-[11px]">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-4 py-1 flex items-center justify-between gap-4">
          <p className="flex items-center gap-1.5 truncate">
            <Store className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>
              <strong>Everything You Need, All in One Place.</strong> Express Store Pickup at{' '}
              <strong className="text-amber-300">{STORE_INFO.branch}</strong> • Code{' '}
              <strong className="text-amber-300">AVRION10</strong> for 10% OFF
            </span>
          </p>
          <div className="hidden sm:flex items-center gap-3 shrink-0 text-emerald-100">
            <span>Open {STORE_INFO.hours}</span>
            <span className="text-emerald-600">|</span>
            <Link to="/track-order" className="hover:text-amber-300 transition font-medium">
              Track Order
            </Link>
          </div>
        </div>
      </div>

      {/* Main Flipkart-Inspired Marketplace Header */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-3 lg:gap-6">
        <AvrionLogo />

        {/* Large Marketplace Search Bar */}
        <SearchBar className="hidden md:block flex-1 max-w-2xl" />

        {/* Marketplace Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {user ? (
            <Link
              to="/dashboard"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-md hover:bg-emerald-50 text-xs font-semibold text-slate-800 transition relative"
            >
              <User className="w-4 h-4 text-emerald-700" />
              <span className="max-w-[95px] truncate">
                {userProfile?.displayName || user.displayName || 'Account'}
              </span>
              {unreadNotifications > 0 && (
                <span className="w-2 h-2 rounded-full bg-orange-500" />
              )}
            </Link>
          ) : (
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
            >
              <User className="w-3.5 h-3.5" /> Login
            </Link>
          )}

          <Link
            to={user ? '/dashboard' : '/track-order'}
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition"
          >
            <Package className="w-4 h-4 text-emerald-700" />
            <span>My Orders</span>
          </Link>

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="hidden sm:inline-flex relative items-center gap-1.5 px-3 py-2 rounded-md hover:bg-orange-50 text-slate-700 hover:text-orange-600 text-xs font-semibold transition"
          >
            <Heart className="w-4 h-4" />
            <span className="hidden xl:inline">Wishlist</span>
            {wishlistIds.length > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-orange-500 text-white text-[10px] font-bold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Open Shopping Cart"
            className="relative inline-flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-2 rounded-md hover:bg-emerald-50 text-slate-800 font-semibold text-xs transition"
          >
            <ShoppingCart className="w-4 h-4 text-emerald-700" />
            <span className="hidden sm:inline">Cart</span>
            <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-orange-500 text-white text-[11px] font-bold flex items-center justify-center">
              {itemCount}
            </span>
          </button>

          {isAdmin && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-100 border border-amber-300 text-xs font-bold text-amber-900 hover:bg-amber-200 transition"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </Link>
          )}

          {user && (
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Logout"
              className="hidden sm:inline-flex p-2 rounded-md text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="md:hidden p-2 rounded-md bg-[#FAF8F2] border border-slate-200 text-slate-700"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Search */}
      <div className="md:hidden px-3 pb-2.5">
        <SearchBar />
      </div>

      {/* Flipkart-Style Picture Category Navigation Strip with Dropdowns */}
      <CategoryNavStrip />

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="flex flex-wrap gap-2">
            <Link to="/" onClick={() => setMobileOpen(false)} className="btn-outline text-xs py-2 px-3">
              Home
            </Link>
            <Link to="/shop" onClick={() => setMobileOpen(false)} className="btn-outline text-xs py-2 px-3">
              Shop All
            </Link>
            <Link to="/track-order" onClick={() => setMobileOpen(false)} className="btn-outline text-xs py-2 px-3">
              <Package className="w-3.5 h-3.5" /> My Orders
            </Link>
            {isAdmin && (
              <Link to="/admin" onClick={() => setMobileOpen(false)} className="btn-accent text-xs py-2 px-3">
                <ShieldCheck className="w-3.5 h-3.5" /> Admin
              </Link>
            )}
          </div>

          {user ? (
            <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-semibold text-emerald-900"
              >
                My Account ({userProfile?.displayName || user.email})
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                className="text-xs font-semibold text-rose-600"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-outline text-xs text-center">
                Login
              </Link>
              <Link to="/signup" onClick={() => setMobileOpen(false)} className="btn-primary text-xs text-center">
                Sign Up
              </Link>
            </div>
          )}

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 mb-2">
              All {categories.length} Categories
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.id}`}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-xl bg-[#FAF8F2] text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
