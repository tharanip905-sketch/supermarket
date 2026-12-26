import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Zap,
} from 'lucide-react';
import ProductGrid from '../components/ProductGrid';
import { useStore } from '../store/useStore';
import {
  calcDiscountPercent,
  computeUnitPriceLabel,
  formatCurrency,
  formatDate,
} from '../utils/format';
import { fetchProductReviews, submitProductReview } from '../services/storeService';
import { isFirebaseConfigured } from '../lib/firebase';

export default function ProductDetailPage() {
  const { productId } = useParams();
  const navigate = useNavigate();

  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const wishlistIds = useStore((s) => s.wishlistIds);
  const user = useStore((s) => s.user);
  const userProfile = useStore((s) => s.userProfile);
  const addToCart = useStore((s) => s.addToCart);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const trackRecentlyViewed = useStore((s) => s.trackRecentlyViewed);
  const addToast = useStore((s) => s.addToast);

  const product = products.find((p) => p.id === productId);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [liveReviews, setLiveReviews] = useState([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setSelectedImageIdx(0);
    setQty(1);
    if (product?.id) {
      trackRecentlyViewed(product.id);
      if (isFirebaseConfigured) {
        fetchProductReviews(product.id)
          .then(setLiveReviews)
          .catch(() => {});
      }
    }
  }, [product?.id, trackRecentlyViewed]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
      .slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-slate-900">Product Not Found</h1>
        <p className="text-sm text-slate-600">
          The product you requested could not be found in the current catalog.
        </p>
        <Link to="/shop" className="btn-primary inline-flex">
          Return to Shop
        </Link>
      </div>
    );
  }

  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const salePrice = product.discountedPrice ?? product.price;
  const discountPct = calcDiscountPercent(product.price, salePrice);
  const unitPriceLabel = computeUnitPriceLabel(salePrice, product.weight || product.unit);
  const category = categories.find((c) => c.id === product.categoryId);
  const isWishlisted = wishlistIds.includes(product.id);
  const outOfStock = (product.stock ?? 0) <= 0;
  const allReviews = [...liveReviews, ...(product.reviews || [])];

  function handleBuyNow() {
    addToCart(product, qty);
    navigate('/checkout');
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    if (!user) {
      addToast({
        type: 'info',
        title: 'Sign in required',
        message: 'Please sign in to post a verified product review.',
      });
      navigate('/login');
      return;
    }
    if (!reviewText.trim()) return;
    setSubmittingReview(true);
    try {
      const id = await submitProductReview({
        productId: product.id,
        userId: user.uid,
        userName: userProfile?.displayName || user.displayName || 'Customer',
        rating: reviewRating,
        comment: reviewText,
      });
      setLiveReviews((prev) => [
        {
          id,
          userName: userProfile?.displayName || user.displayName || 'Customer',
          rating: reviewRating,
          comment: reviewText.trim(),
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setReviewText('');
      addToast({
        type: 'success',
        title: 'Review Published',
        message: 'Thank you for sharing your feedback!',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Could not publish review',
        message: err?.message || 'Configure Firebase to store live reviews.',
      });
    } finally {
      setSubmittingReview(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-16">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-emerald-700 font-medium">Home</Link>
        <span>/</span>
        {category && (
          <>
            <Link to={`/category/${category.id}`} className="hover:text-emerald-700 font-medium">
              {category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-slate-900 font-semibold truncate">{product.name}</span>
      </div>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square rounded-3xl bg-white border border-slate-200 shadow-card overflow-hidden">
            <img
              src={gallery[selectedImageIdx]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {discountPct > 0 && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-orange-500 text-white text-xs font-bold shadow-sm">
                Save {discountPct}%
              </span>
            )}
            {product.isDemo && (
              <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-amber-100 border border-amber-200 text-xs font-semibold text-amber-900">
                Demo Inventory
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {gallery.map((imgUrl, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedImageIdx(idx)}
                className={`aspect-square rounded-2xl overflow-hidden border-2 bg-white transition ${
                  selectedImageIdx === idx
                    ? 'border-emerald-600 shadow-card'
                    : 'border-slate-200 opacity-75 hover:opacity-100'
                }`}
              >
                <img src={imgUrl} alt={`${product.name} view ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                {product.brand}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                  outOfStock
                    ? 'bg-rose-50 border-rose-200 text-rose-700'
                    : product.stock <= 10
                    ? 'bg-amber-50 border-amber-200 text-amber-800'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}
              >
                {outOfStock
                  ? 'Out of Stock'
                  : product.stock <= 10
                  ? `Low Stock (${product.stock} left)`
                  : `In Stock (${product.stock} available)`}
              </span>
            </div>

            <h1 className="font-display font-extrabold text-2xl sm:text-4xl text-slate-900">
              {product.name}
            </h1>

            {product.unit && (
              <p className="text-xs font-medium text-slate-500">Pack / Size: {product.unit}</p>
            )}

            <div className="flex items-center gap-3 pt-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {Number(product.rating || 4.8).toFixed(1)}
              </span>
              <span className="text-xs text-slate-500">
                {allReviews.length} customer reviews
              </span>
            </div>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-1.5">
            <div className="flex flex-wrap items-baseline gap-4">
              <span className="font-display font-extrabold text-3xl text-emerald-800">
                {formatCurrency(salePrice)}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="text-base text-slate-400 line-through">
                    MRP {formatCurrency(product.price)}
                  </span>
                  <span className="text-xs font-bold text-orange-600">
                    You save {formatCurrency(product.price - salePrice)} ({discountPct}% OFF)
                  </span>
                </>
              )}
              {unitPriceLabel && (
                <span className="px-2.5 py-0.5 rounded-full bg-white border border-emerald-200 text-xs font-bold text-emerald-800">
                  {unitPriceLabel}
                </span>
              )}
            </div>
            {product.priceStatus === 'estimated_reference' && (
              <p className="text-[11px] text-amber-800 font-medium">
                Estimated Tamil Nadu / Indian retail reference price (pending admin review). Last updated: {formatDate(product.priceUpdatedAt)}
              </p>
            )}
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">{product.description}</p>

          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-xl bg-white border border-slate-200 shadow-sm px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2 text-slate-600 hover:text-slate-900"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold text-slate-900">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock || 50, q + 1))}
                  aria-label="Increase quantity"
                  className="p-2 text-slate-600 hover:text-slate-900"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product, qty)}
                className="btn-primary flex-1 py-3.5 text-sm min-w-[160px]"
              >
                <ShoppingCart className="w-4 h-4" /> Add to Cart
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id, product.name)}
                aria-label="Toggle Wishlist"
                className={`p-3.5 rounded-xl border transition ${
                  isWishlisted
                    ? 'bg-orange-50 border-orange-300 text-orange-600'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-orange-500'
                }`}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-orange-500' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleBuyNow}
              className="btn-accent w-full py-3.5 text-sm"
            >
              <Zap className="w-4 h-4" /> Buy Now
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="market-card p-3.5 flex items-center gap-3 text-xs">
              <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-slate-700 font-medium">Free delivery on orders ₹999+</span>
            </div>
            <div className="market-card p-3.5 flex items-center gap-3 text-xs">
              <ShieldCheck className="w-4 h-4 text-orange-500 shrink-0" />
              <span className="text-slate-700 font-medium">100% freshness &amp; quality guarantee</span>
            </div>
          </div>

          <Link
            to={category ? `/category/${category.id}` : '/shop'}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to {category?.name || 'Catalog'}
          </Link>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 border-t border-slate-200">
        <div className="lg:col-span-5 market-card rounded-3xl p-6 space-y-4 h-fit">
          <h2 className="font-display font-bold text-lg text-slate-900">
            Write a Customer Review
          </h2>
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Your Rating</label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1.5 rounded-lg bg-[#FAF8F2] border border-slate-200"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        star <= reviewRating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Review</label>
              <textarea
                rows={3}
                required
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share quality, freshness, or delivery experience..."
                className="market-input resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="btn-primary w-full py-2.5 text-xs"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display font-bold text-lg text-slate-900">
            Customer Reviews ({allReviews.length})
          </h2>
          {allReviews.map((rev) => (
            <div key={rev.id} className="market-card p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">{rev.userName}</span>
                <span className="text-[11px] text-slate-400">{formatDate(rev.createdAt)}</span>
              </div>
              <div className="flex items-center gap-1">
                {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{rev.comment}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6 pt-8 border-t border-slate-200">
          <h2 className="font-display font-bold text-2xl text-slate-900">
            Related Products
          </h2>
          <ProductGrid products={relatedProducts} />
        </section>
      )}
    </div>
  );
}
