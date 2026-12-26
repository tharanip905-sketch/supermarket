import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Heart,
  User,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  Leaf,
  LogOut,
  Package,
  MapPin,
} from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import { useStore } from '../store/useStore';
import AvrionLogo from './AvrionLogo';
import SearchBar from './SearchBar';

const DELIVERY_CITIES = [
  'Chennai, TN • 600001',
  'Coimbatore, TN • 641001',
  'Madurai, TN • 625001',
  'Tiruchirappalli, TN • 620001',
  'Bengaluru, KA • 560038',
  'Mumbai, MH • 400001',
  'Hyderabad, TS • 500081',
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [locOpen, setLocOpen] = useState(false);
  const [customPin, setCustomPin] = useState('');
  const locRef = useRef(null);
  const navigate = useNavigate();

  const user = useStore((s) => s.user);
  const userProfile = useStore((s) => s.userProfile);
  const isAdmin = useStore((s) => s.isAdmin);
  const categories = useStore((s) => s.categories);
  const cartItems = useStore((s) => s.cartItems);
  const wishlistIds = useStore((s) => s.wishlistIds);
  const unreadNotifications = useStore((s) => s.unreadNotifications);
  const deliveryLocation = useStore((s) => s.deliveryLocation);
  const setDeliveryLocation = useStore((s) => s.setDeliveryLocation);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const addToast = useStore((s) => s.addToast);

  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    function handleOutside(e) {
      if (locRef.current && !locRef.current.contains(e.target)) {
        setLocOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  async function handleLogout() {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
      addToast({ type: 'info', title: 'Signed out', message: 'See you soon at AVRION Supermarket.' });
      navigate('/');
    }
  }

  function selectCity(loc) {
    setDeliveryLocation(loc);
    setLocOpen(false);
    addToast({ type: 'success', title: 'Delivery Location Updated', message: `Delivering to ${loc}` });
  }

  function handleCustomPin(e) {
    e.preventDefault();
    const trimmed = customPin.trim();
    if (!trimmed) return;
    selectCity(trimmed);
    setCustomPin('');
  }

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-900/10 bg-white shadow-soft">
      {/* Top Fresh Promo Bar */}
      <div className="bg-emerald-800 text-emerald-50 text-xs">
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between gap-4">
          <p className="flex items-center gap-2 truncate">
            <Leaf className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>
              <strong>Everything You Need, All in One Place.</strong> Free delivery above{' '}
              <strong className="text-amber-300">₹999</strong> • Code{' '}
              <strong className="text-amber-300">AVRION10</strong> for 10% OFF
            </span>
          </p>
          <div className="hidden sm:flex items-center gap-4 shrink-0 text-emerald-100">
            <Link to="/track-order" className="hover:text-amber-300 transition">
              Track Order
            </Link>
            <span className="text-emerald-600">|</span>
            <Link to="/shop" className="hover:text-amber-300 transition">
              23 Shopping Departments
            </Link>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3 lg:gap-5">
        <div className="flex items-center gap-3 shrink-0">
          <AvrionLogo />

          {/* Delivery Location Selector */}
          <div ref={locRef} className="relative hidden lg:block">
            <button
              type="button"
              onClick={() => setLocOpen((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF8F2] border border-emerald-900/10 hover:border-emerald-400 text-left transition"
            >
              <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
              <div className="leading-tight">
                <span className="block text-[10px] text-slate-500 font-medium">Deliver to</span>
                <span className="block text-xs font-bold text-emerald-950 max-w-[130px] truncate">
                  {deliveryLocation}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {locOpen && (
              <div className="absolute left-0 top-full mt-2 w-72 rounded-2xl bg-white border border-slate-200 shadow-card-hover p-4 space-y-3 z-50">
                <p className="text-xs font-bold text-slate-900">Choose Delivery Location</p>
                <div className="space-y-1">
                  {DELIVERY_CITIES.map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => selectCity(city)}
                      className={`w-full text-left px-3 py-1.5 rounded-xl text-xs transition ${
                        deliveryLocation === city
                          ? 'bg-emerald-50 text-emerald-800 font-bold'
                          : 'text-slate-700 hover:bg-[#FAF8F2]'
                      }`}
                    >
                      {city}
                    </button>
                  ))}
                </div>
                <form onSubmit={handleCustomPin} className="flex gap-2 pt-2 border-t border-slate-100">
                  <input
                    type="text"
                    value={customPin}
                    onChange={(e) => setCustomPin(e.target.value)}
                    placeholder="City or PIN code"
                    className="market-input py-1.5 text-xs"
                  />
                  <button type="submit" className="btn-primary py-1.5 px-3 text-xs shrink-0">
                    Set
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden xl:flex items-center gap-1 text-sm font-medium">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `px-3 py-2 rounded-xl transition ${
                isActive
                  ? 'text-emerald-800 bg-emerald-50 font-semibold'
                  : 'text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/50'
              }`
            }
          >
            Home
          </NavLink>

          <div
            className="relative"
            onMouseEnter={() => setCatOpen(true)}
            onMouseLeave={() => setCatOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCatOpen((v) => !v)}
              className="flex items-center gap-1 px-3 py-2 rounded-xl text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/50 transition"
            >
              Categories <ChevronDown className="w-4 h-4" />
            </button>

            {catOpen && (
              <div className="absolute left-0 top-full pt-2 w-[680px] z-50">
                <div className="rounded-2xl bg-white border border-slate-200 shadow-card-hover p-4 grid grid-cols-3 gap-1.5 max-h-[70vh] overflow-y-auto">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/category/${cat.id}`}
                      onClick={() => setCatOpen(false)}
                      className="px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition flex items-center justify-between gap-2"
                    >
                      <span className="truncate">{cat.name}</span>
                      <span className="text-[10px] text-emerald-600 shrink-0">→</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <NavLink
            to="/shop"
            className={({ isActive }) =>
              `px-3 py-2 rounded-xl transition ${
                isActive
                  ? 'text-emerald-800 bg-emerald-50 font-semibold'
                  : 'text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/50'
              }`
            }
          >
            Shop All
          </NavLink>
          <NavLink
            to="/track-order"
            className={({ isActive }) =>
              `px-3 py-2 rounded-xl transition ${
                isActive
                  ? 'text-emerald-800 bg-emerald-50 font-semibold'
                  : 'text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/50'
              }`
            }
          >
            Orders
          </NavLink>
        </nav>

        {/* Search Bar */}
        <SearchBar className="hidden md:block flex-1 max-w-md" />

        {/* Action Icons */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative p-2.5 rounded-xl bg-[#FAF8F2] border border-slate-200 hover:border-orange-300 text-slate-700 hover:text-orange-600 transition"
          >
            <Heart className="w-4 h-4" />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-orange-500 text-white text-[10px] font-bold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Open Shopping Cart"
            className="relative inline-flex items-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-900 font-semibold text-xs transition"
          >
            <ShoppingCart className="w-4 h-4 text-emerald-700" />
            <span className="hidden sm:inline">Cart</span>
            <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center">
              {itemCount}
            </span>
          </button>

          {isAdmin && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-100 border border-amber-300 text-xs font-semibold text-amber-900 hover:bg-amber-200 transition"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </Link>
          )}

          {user ? (
            <div className="hidden sm:flex items-center gap-1.5">
              <Link
                to="/dashboard"
                className="relative inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FAF8F2] border border-slate-200 hover:border-emerald-400 text-xs font-semibold text-slate-800 transition"
              >
                <User className="w-3.5 h-3.5 text-emerald-700" />
                <span className="max-w-[90px] truncate">
                  {userProfile?.displayName || user.displayName || 'Account'}
                </span>
                {unreadNotifications > 0 && (
                  <span className="w-2 h-2 rounded-full bg-orange-500" />
                )}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Logout"
                className="p-2 rounded-xl bg-[#FAF8F2] border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-300 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link to="/login" className="btn-outline py-2 px-3 text-xs">
                Login
              </Link>
              <Link to="/signup" className="btn-primary py-2 px-3 text-xs">
                Sign Up
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="xl:hidden p-2.5 rounded-xl bg-[#FAF8F2] border border-slate-200 text-slate-700"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Search & Location */}
      <div className="md:hidden px-4 pb-3 space-y-2">
        <SearchBar />
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
          <select
            value={deliveryLocation}
            onChange={(e) => selectCity(e.target.value)}
            aria-label="Delivery Location"
            className="bg-[#FAF8F2] border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold text-emerald-900"
          >
            {DELIVERY_CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="flex flex-wrap gap-2">
            <Link to="/" onClick={() => setMobileOpen(false)} className="btn-outline text-xs py-2 px-3">
              Home
            </Link>
            <Link to="/shop" onClick={() => setMobileOpen(false)} className="btn-outline text-xs py-2 px-3">
              Shop All
            </Link>
            <Link to="/track-order" onClick={() => setMobileOpen(false)} className="btn-outline text-xs py-2 px-3">
              <Package className="w-3.5 h-3.5" /> Track Order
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
                My Dashboard ({userProfile?.displayName || user.email})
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
