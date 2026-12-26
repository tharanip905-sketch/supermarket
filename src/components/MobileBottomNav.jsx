import { Link, useLocation } from 'react-router-dom';
import { Home, LayoutGrid, Package, Heart, ShoppingCart } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function MobileBottomNav() {
  const { pathname } = useLocation();
  const user = useStore((s) => s.user);
  const cartItems = useStore((s) => s.cartItems);
  const wishlistIds = useStore((s) => s.wishlistIds);
  const setCartOpen = useStore((s) => s.setCartOpen);

  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const isHome = pathname === '/';
  const isShop = pathname.startsWith('/shop') || pathname.startsWith('/category');
  const isOrders = pathname.startsWith('/dashboard') || pathname.startsWith('/track-order');
  const isWishlist = pathname.startsWith('/wishlist');

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-[0_-2px_10px_rgba(15,23,42,0.08)] grid grid-cols-5 h-14"
    >
      <Link
        to="/"
        className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition ${
          isHome ? 'text-emerald-700 font-bold' : 'text-slate-600'
        }`}
      >
        <Home className={`w-4 h-4 ${isHome ? 'text-emerald-600' : ''}`} />
        <span>Home</span>
      </Link>

      <Link
        to="/shop"
        className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition ${
          isShop ? 'text-emerald-700 font-bold' : 'text-slate-600'
        }`}
      >
        <LayoutGrid className={`w-4 h-4 ${isShop ? 'text-emerald-600' : ''}`} />
        <span>Categories</span>
      </Link>

      <Link
        to={user ? '/dashboard' : '/track-order'}
        className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition ${
          isOrders ? 'text-emerald-700 font-bold' : 'text-slate-600'
        }`}
      >
        <Package className={`w-4 h-4 ${isOrders ? 'text-emerald-600' : ''}`} />
        <span>Orders</span>
      </Link>

      <Link
        to="/wishlist"
        className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition ${
          isWishlist ? 'text-orange-600 font-bold' : 'text-slate-600'
        }`}
      >
        <div className="relative">
          <Heart className={`w-4 h-4 ${isWishlist ? 'fill-orange-500 text-orange-500' : ''}`} />
          {wishlistIds.length > 0 && (
            <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-orange-500 text-white text-[9px] font-bold flex items-center justify-center">
              {wishlistIds.length}
            </span>
          )}
        </div>
        <span>Wishlist</span>
      </Link>

      <button
        type="button"
        onClick={() => setCartOpen(true)}
        className="relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-emerald-700"
      >
        <div className="relative">
          <ShoppingCart className="w-4 h-4" />
          <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-orange-500 text-white text-[9px] font-bold flex items-center justify-center">
            {itemCount}
          </span>
        </div>
        <span>Cart</span>
      </button>
    </nav>
  );
}
