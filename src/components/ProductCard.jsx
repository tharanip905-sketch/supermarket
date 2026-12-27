import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Zap } from 'lucide-react';
import { useStore } from '../store/useStore';
import {
  calcDiscountPercent,
  computeUnitPriceLabel,
  formatCurrency,
} from '../utils/format';
import { resolveProductImage } from '../data/productImages';

export default function ProductCard({ product, compact = false }) {
  const navigate = useNavigate();
  const addToCart = useStore((s) => s.addToCart);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const wishlistIds = useStore((s) => s.wishlistIds);

  const isWishlisted = wishlistIds.includes(product.id);
  const mrp = Number(product.price || 0);
  const sellingPrice = Number(product.discountedPrice ?? product.price ?? 0);
  const discountPct = calcDiscountPercent(mrp, sellingPrice);
  const unitPriceLabel = computeUnitPriceLabel(sellingPrice, product.weight || product.unit);
  const stock = product.stock ?? 0;
  const outOfStock = stock <= 0 || product.available === false;
  const imgSrc = resolveProductImage(product);

  function handleBuyNow() {
    addToCart(product, 1);
    navigate('/checkout');
  }

  return (
    <article className="group relative flex flex-col rounded-md bg-white border border-slate-200/80 overflow-hidden h-full transition-all duration-150 hover:shadow-[0_4px_14px_rgba(15,23,42,0.1)] hover:border-emerald-500/40">
      {/* Image Frame */}
      <div
        className={`relative bg-white overflow-hidden border-b border-slate-100 ${
          compact ? 'h-40 sm:h-44 p-2' : 'aspect-square p-2.5'
        }`}
      >
        <Link to={`/product/${product.id}`} className="block w-full h-full rounded overflow-hidden">
          <img
            src={imgSrc}
            alt={`${product.name} by ${product.brand}`}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
        </Link>

        {discountPct > 0 && (
          <span className="absolute top-3 left-3 px-2 py-0.5 rounded text-[10px] font-extrabold bg-orange-500 text-white shadow-sm pointer-events-none">
            {discountPct}% OFF
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product.id, product.name)}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 p-1.5 rounded-full border shadow-sm transition ${
            isWishlisted
              ? 'bg-orange-50 border-orange-300 text-orange-600'
              : 'bg-white/95 border-slate-200 text-slate-400 hover:text-orange-500'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-orange-500' : ''}`} />
        </button>
      </div>

      {/* Body */}
      <div className="p-2.5 sm:p-3 flex flex-col flex-1 justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
              {product.brand}
            </span>
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-700 text-white text-[9.5px] sm:text-[10px] font-bold shrink-0">
              {Number(product.rating || 4.8).toFixed(1)}
              <Star className="w-2.5 h-2.5 fill-white text-white" />
            </span>
          </div>

          <Link
            to={`/product/${product.id}`}
            className="font-semibold text-xs sm:text-[13px] leading-snug text-slate-900 hover:text-emerald-700 transition line-clamp-2 block min-h-[2.25rem]"
          >
            {product.name}
          </Link>

          <div className="flex flex-wrap items-center gap-1 text-[10px] sm:text-[11px] text-slate-500">
            <span className="truncate">{product.weight || product.unit || 'Standard Pack'}</span>
            {unitPriceLabel && (
              <span className="hidden sm:inline text-emerald-700 font-medium">• {unitPriceLabel}</span>
            )}
          </div>
          <span
            className={`text-[10px] font-semibold block ${
              outOfStock
                ? 'text-rose-600'
                : stock <= 10
                ? 'text-orange-600'
                : 'text-emerald-700'
            }`}
          >
            {outOfStock ? 'Out of Stock' : stock <= 10 ? `Only ${stock} left` : 'In Stock'}
          </span>
        </div>

        <div className="space-y-1.5 pt-1.5 border-t border-slate-100">
          <div className="flex flex-wrap items-baseline gap-1">
            <span className="text-sm sm:text-base font-extrabold text-slate-900">
              {formatCurrency(sellingPrice)}
            </span>
            {discountPct > 0 && (
              <>
                <span className="text-[10px] sm:text-xs text-slate-400 line-through">
                  {formatCurrency(mrp)}
                </span>
                <span className="text-[10px] sm:text-xs font-bold text-emerald-700">
                  {discountPct}% off
                </span>
              </>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product, 1)}
                className="min-h-[34px] inline-flex items-center justify-center gap-1 px-1.5 sm:px-2 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition disabled:opacity-40 whitespace-nowrap"
              >
                <ShoppingCart className="w-3 h-3 shrink-0" />
                <span>Add</span>
              </button>
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="min-h-[34px] inline-flex items-center justify-center gap-1 px-1.5 sm:px-2 py-1.5 rounded bg-orange-500 hover:bg-orange-600 text-white text-[11px] font-bold transition disabled:opacity-40 whitespace-nowrap"
              >
                <Zap className="w-3 h-3 shrink-0" />
                <span>Buy</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
