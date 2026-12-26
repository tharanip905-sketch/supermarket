import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, Zap } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../utils/format';

export default function Wishlist({ compact = false }) {
  const navigate = useNavigate();
  const products = useStore((s) => s.products);
  const wishlistIds = useStore((s) => s.wishlistIds);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addToCart = useStore((s) => s.addToCart);

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  if (!savedProducts.length) {
    return (
      <div className="rounded-3xl bg-white border border-slate-200 shadow-card p-10 text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-center mx-auto text-orange-500">
          <Heart className="w-5 h-5" />
        </div>
        <h3 className="font-display font-bold text-base text-slate-900">
          Your wishlist is empty
        </h3>
        <p className="text-xs text-slate-600 max-w-sm mx-auto">
          Tap the heart icon on any product to save favorites for quick reordering.
        </p>
        <Link to="/shop" className="btn-primary text-xs inline-flex mt-2">
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div
      className={`grid gap-4 ${
        compact ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      }`}
    >
      {savedProducts.map((product) => (
        <div
          key={product.id}
          className="bg-white border border-slate-200 shadow-card rounded-2xl p-4 flex items-center gap-4"
        >
          <Link
            to={`/product/${product.id}`}
            className="w-20 h-20 rounded-xl overflow-hidden bg-[#FFFDF9] border border-slate-100 shrink-0"
          >
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </Link>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 truncate">
              {product.brand}
            </p>
            <Link
              to={`/product/${product.id}`}
              className="text-sm font-bold text-slate-900 hover:text-emerald-700 line-clamp-1"
            >
              {product.name}
            </Link>
            <p className="text-sm font-extrabold text-emerald-800 mt-1">
              {formatCurrency(product.discountedPrice ?? product.price)}
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-2.5">
              <button
                type="button"
                disabled={(product.stock ?? 0) <= 0}
                onClick={() => addToCart(product, 1)}
                className="btn-primary py-1.5 px-3 text-xs"
              >
                <ShoppingCart className="w-3.5 h-3.5" /> Add
              </button>
              <button
                type="button"
                disabled={(product.stock ?? 0) <= 0}
                onClick={() => {
                  addToCart(product, 1);
                  navigate('/checkout');
                }}
                className="btn-accent py-1.5 px-3 text-xs"
              >
                <Zap className="w-3.5 h-3.5" /> Buy Now
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id, product.name)}
                aria-label="Remove from wishlist"
                className="p-2 rounded-md bg-[#FAF8F2] border border-slate-200 text-slate-500 hover:text-rose-600"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
