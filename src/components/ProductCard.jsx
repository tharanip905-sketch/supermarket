import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { useStore } from '../store/useStore';
import {
  calcDiscountPercent,
  computeUnitPriceLabel,
  formatCurrency,
} from '../utils/format';
import { resolveProductImage } from '../data/productImages';

export default function ProductCard({ product }) {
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

  return (
    <article className="group relative flex flex-col rounded-2xl bg-white border border-slate-200/90 shadow-card overflow-hidden h-full transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover hover:border-emerald-500/40">
      {/* Image */}
      <div className="relative aspect-square bg-[#FFFDF9] overflow-hidden border-b border-slate-100">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <img
            src={imgSrc}
            alt={`${product.name} by ${product.brand}`}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
        </Link>

        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {discountPct > 0 && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-500 text-white shadow-sm">
              {discountPct}% OFF
            </span>
          )}
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border shadow-sm ${
              outOfStock
                ? 'bg-rose-50 border-rose-200 text-rose-700'
                : stock <= 10
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            {outOfStock ? 'Out of Stock' : stock <= 10 ? `Only ${stock} left` : 'In Stock'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id, product.name)}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 p-2 rounded-full border shadow-sm transition ${
            isWishlisted
              ? 'bg-orange-50 border-orange-300 text-orange-600'
              : 'bg-white/95 border-slate-200 text-slate-500 hover:text-orange-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-orange-500' : ''}`} />
        </button>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 truncate">
              {product.brand}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-900 shrink-0">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {Number(product.rating || 4.8).toFixed(1)}
            </span>
          </div>

          <Link
            to={`/product/${product.id}`}
            className="font-display font-bold text-sm text-slate-900 hover:text-emerald-700 transition line-clamp-2 block"
          >
            {product.name}
          </Link>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-medium">{product.weight || product.unit || 'Standard Pack'}</span>
            {unitPriceLabel && (
              <span className="px-1.5 py-0.5 rounded bg-[#FAF8F2] border border-slate-200 text-[10px] font-semibold text-emerald-800">
                {unitPriceLabel}
              </span>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-end justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-extrabold text-emerald-800">
                {formatCurrency(sellingPrice)}
              </span>
              {discountPct > 0 && (
                <span className="text-[11px] text-slate-400 line-through">
                  MRP {formatCurrency(mrp)}
                </span>
              )}
            </div>
            {product.priceStatus === 'estimated_reference' && (
              <span className="text-[10px] text-amber-700 font-medium block">
                Est. ref. price
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product, 1)}
            className="btn-primary px-3.5 py-2 text-xs rounded-xl shrink-0"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  );
}
