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
  Store,
  Zap,
} from 'lucide-react';
import ProductGrid from '../components/ProductGrid';
import { useStore } from '../store/useStore';
import {
  calcDiscountPercent,
  computeUnitPriceLabel,
  formatCurrency,
  formatDate,
  STORE_INFO,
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
    <div className="bg-[#F1F4F2] min-h-screen py-3">
      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-4 space-y-3.5">
        {/* Main White Marketplace Product Container */}
        <div className="bg-white border border-slate-200/80 shadow-sm rounded-md p-4 sm:p-6">
          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 pb-4 border-b border-slate-100 mb-5">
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
            <span className="text-slate-800 font-semibold truncate">{product.name}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Flipkart-Style Sticky Left Gallery + Action Buttons */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                {/* Thumbnail Rail (horizontal on mobile, vertical on sm+) */}
                <div className="order-2 sm:order-1 sm:col-span-2 flex sm:flex-col gap-2 overflow-x-auto no-scrollbar">
                  {gallery.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onMouseEnter={() => setSelectedImageIdx(idx)}
                      onClick={() => setSelectedImageIdx(idx)}
                      className={`w-16 h-16 sm:w-full sm:h-auto aspect-square shrink-0 rounded border-2 bg-white overflow-hidden transition ${
                        selectedImageIdx === idx
                          ? 'border-emerald-600'
                          : 'border-slate-200 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${product.name} view ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>

                {/* Main Image Box */}
                <div className="order-1 sm:order-2 sm:col-span-10 relative aspect-square rounded-md border border-slate-200 bg-white overflow-hidden">
                  <img
                    src={gallery[selectedImageIdx]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id, product.name)}
                    aria-label="Toggle Wishlist"
                    className={`absolute top-3 right-3 p-2.5 rounded-full border shadow-sm transition ${
                      isWishlisted
                        ? 'bg-orange-50 border-orange-300 text-orange-600'
                        : 'bg-white border-slate-200 text-slate-500 hover:text-orange-500'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-orange-500' : ''}`} />
                  </button>
                  {discountPct > 0 && (
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded bg-orange-500 text-white text-xs font-extrabold">
                      {discountPct}% OFF
                    </span>
                  )}
                </div>
              </div>

              {/* Quantity Selector */}
              <div className="flex items-center justify-between bg-[#FAF8F2] border border-slate-200 rounded-md px-4 py-2">
                <span className="text-xs font-bold text-slate-700">Quantity</span>
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-1.5 rounded bg-white border border-slate-200 text-slate-700 hover:border-emerald-500"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-sm font-extrabold text-slate-900">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(product.stock || 50, q + 1))}
                    aria-label="Increase quantity"
                    className="p-1.5 rounded bg-white border border-slate-200 text-slate-700 hover:border-emerald-500"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Split Flipkart Action Bar */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => addToCart(product, qty)}
                  className="btn-accent py-3.5 text-xs sm:text-sm uppercase tracking-wide font-extrabold"
                >
                  <ShoppingCart className="w-4 h-4" /> Add to Cart
                </button>
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={handleBuyNow}
                  className="btn-primary py-3.5 text-xs sm:text-sm uppercase tracking-wide font-extrabold"
                >
                  <Zap className="w-4 h-4" /> Buy Now
                </button>
              </div>
            </div>

            {/* Right Product Information & Store Pickup Panel */}
            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {product.brand}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded text-xs font-bold border ${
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

                <h1 className="font-display font-bold text-xl sm:text-2xl text-slate-900 leading-snug">
                  {product.name}
                </h1>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-700 text-white text-xs font-bold">
                    {Number(product.rating || 4.8).toFixed(1)}
                    <Star className="w-3 h-3 fill-white text-white" />
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {allReviews.length} Ratings &amp; Reviews
                  </span>
                  {product.weight && (
                    <span className="text-xs font-semibold text-slate-700 bg-[#FAF8F2] border border-slate-200 px-2 py-0.5 rounded">
                      Pack: {product.weight}
                    </span>
                  )}
                </div>
              </div>

              {/* Price Block */}
              <div className="space-y-1 py-3 border-y border-slate-100">
                <p className="text-xs font-bold text-emerald-700">Special Marketplace Price</p>
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="font-display font-extrabold text-3xl text-slate-900">
                    {formatCurrency(salePrice)}
                  </span>
                  {discountPct > 0 && (
                    <>
                      <span className="text-sm text-slate-400 line-through">
                        {formatCurrency(product.price)}
                      </span>
                      <span className="text-sm font-bold text-emerald-700">
                        {discountPct}% off
                      </span>
                    </>
                  )}
                  {unitPriceLabel && (
                    <span className="px-2.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
                      {unitPriceLabel}
                    </span>
                  )}
                </div>
                {product.priceStatus === 'estimated_reference' && (
                  <p className="text-[11px] text-amber-700 font-medium pt-0.5">
                    Estimated Tamil Nadu / Indian retail reference price • Updated {formatDate(product.priceUpdatedAt)}
                  </p>
                )}
              </div>

              {/* Store Pickup & Payment Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-md bg-[#FAF8F2] border border-slate-200 p-3.5 space-y-1 text-xs">
                  <p className="font-bold text-emerald-800 flex items-center gap-1.5">
                    <Store className="w-4 h-4" /> Express Store Pickup
                  </p>
                  <p className="text-slate-700 font-medium">{STORE_INFO.branch}</p>
                  <p className="text-[11px] text-slate-500">
                    ₹0 Pickup Fee • Pay Online or Cash at Store
                  </p>
                </div>
                <div className="rounded-md bg-[#FAF8F2] border border-slate-200 p-3.5 space-y-1 text-xs">
                  <p className="font-bold text-orange-600 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" /> AVRION Quality &amp; Billing
                  </p>
                  <p className="text-slate-700 font-medium">100% Freshness Verified</p>
                  <p className="text-[11px] text-slate-500">
                    Instant Bill No &amp; printable PDF invoice
                  </p>
                </div>
              </div>

              {/* Highlights & Description */}
              <div className="space-y-3 pt-1">
                <h2 className="text-sm font-bold text-slate-900">Product Description &amp; Pack Info</h2>
                <p className="text-sm text-slate-700 leading-relaxed">{product.description}</p>
                <div className="grid grid-cols-2 gap-2 text-xs bg-[#FAF8F2] border border-slate-200 rounded-md p-3">
                  <div>
                    <span className="text-slate-500">Brand:</span>{' '}
                    <strong className="text-slate-800">{product.brand}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Pack Size:</span>{' '}
                    <strong className="text-slate-800">{product.weight || product.unit || 'Standard'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Department:</span>{' '}
                    <strong className="text-slate-800">{category?.name || product.categoryId}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Fulfillment:</span>{' '}
                    <strong className="text-emerald-700">Store Pickup Only</strong>
                  </div>
                </div>
              </div>

              <Link
                to={category ? `/category/${category.id}` : '/shop'}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline pt-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to {category?.name || 'Marketplace'}
              </Link>
            </div>
          </div>
        </div>

        {/* Ratings & Reviews */}
        <section className="bg-white border border-slate-200/80 shadow-sm rounded-md p-4 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-[#FAF8F2] border border-slate-200 rounded-md p-5 space-y-4 h-fit">
              <h2 className="font-display font-bold text-base text-slate-900">
                Write a Product Review
              </h2>
              <form onSubmit={handleReviewSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Your Rating</label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="p-1.5 rounded bg-white border border-slate-200"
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
                    placeholder="Share product freshness, packaging, or store pickup experience..."
                    className="market-input resize-none text-xs"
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

            <div className="lg:col-span-7 space-y-3">
              <h2 className="font-display font-bold text-base text-slate-900">
                Customer Reviews ({allReviews.length})
              </h2>
              {allReviews.map((rev) => (
                <div key={rev.id} className="border border-slate-200 rounded-md p-4 space-y-1.5 bg-[#FAF8F2]/60">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-700 text-white text-[10px] font-bold">
                        {rev.rating || 5} ★
                      </span>
                      <span className="text-xs font-bold text-slate-900">{rev.userName}</span>
                    </div>
                    <span className="text-[11px] text-slate-400">{formatDate(rev.createdAt)}</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="bg-white border border-slate-200/80 shadow-sm rounded-md p-4 sm:p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-slate-900">
              Similar Products You Might Like
            </h2>
            <ProductGrid products={relatedProducts} />
          </section>
        )}
      </div>

      {/* Sticky Mobile Action Bar (above MobileBottomNav) */}
      <div className="no-print md:hidden fixed bottom-14 left-0 right-0 z-30 bg-white border-t border-slate-200 px-3 py-2 grid grid-cols-2 gap-2 shadow-[0_-4px_12px_rgba(15,23,42,0.08)]">
        <button
          type="button"
          disabled={outOfStock}
          onClick={() => addToCart(product, qty)}
          className="btn-accent py-2.5 text-xs uppercase tracking-wide font-extrabold"
        >
          <ShoppingCart className="w-4 h-4" /> Add to Cart
        </button>
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleBuyNow}
          className="btn-primary py-2.5 text-xs uppercase tracking-wide font-extrabold"
        >
          <Zap className="w-4 h-4" /> Buy Now
        </button>
      </div>
    </div>
  );
}
