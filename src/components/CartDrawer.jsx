import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Tag,
  ArrowRight,
  Truck,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../utils/format';

export default function CartDrawer() {
  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState(null);
  const navigate = useNavigate();

  const cartOpen = useStore((s) => s.cartOpen);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const cartItems = useStore((s) => s.cartItems);
  const appliedCoupon = useStore((s) => s.appliedCoupon);
  const updateCartQty = useStore((s) => s.updateCartQty);
  const removeFromCart = useStore((s) => s.removeFromCart);
  const applyCouponCode = useStore((s) => s.applyCouponCode);
  const removeCoupon = useStore((s) => s.removeCoupon);
  const getCartSummary = useStore((s) => s.getCartSummary);

  const summary = getCartSummary();
  const freeDeliveryThreshold = 999;
  const remainingForFree = Math.max(0, freeDeliveryThreshold - (summary.subtotal - summary.discount));

  function handleApplyCoupon(e) {
    e.preventDefault();
    const res = applyCouponCode(couponInput);
    setCouponFeedback(res);
    if (res.ok) setCouponInput('');
  }

  function proceedToCheckout() {
    setCartOpen(false);
    navigate('/checkout');
  }

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-[70] bg-slate-900/45"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            aria-label="Shopping Cart Drawer"
            className="fixed top-0 right-0 bottom-0 z-[80] w-full max-w-md bg-white border-l border-slate-200 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-[#FAF8F2]">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                  <ShoppingCart className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-base text-slate-900">
                    Your Shopping Cart
                  </h2>
                  <p className="text-xs text-slate-500">
                    {summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
                className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Free Delivery Progress */}
            {cartItems.length > 0 && (
              <div className="px-5 py-3 bg-emerald-50 border-b border-emerald-100 text-xs">
                <div className="flex items-center gap-2 text-emerald-900 mb-1.5">
                  <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                  {remainingForFree === 0 ? (
                    <span className="font-semibold">
                      You unlocked FREE home delivery!
                    </span>
                  ) : (
                    <span>
                      Add <strong className="text-orange-600">{formatCurrency(remainingForFree)}</strong> more for free standard delivery
                    </span>
                  )}
                </div>
                <div className="h-2 rounded-full bg-emerald-200/70 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-orange-500 transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        100,
                        ((summary.subtotal - summary.discount) / freeDeliveryThreshold) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3.5 bg-[#FAF8F2]/50">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                    <ShoppingCart className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-display font-bold text-base text-slate-900">
                      Your cart is empty
                    </p>
                    <p className="text-xs text-slate-500 max-w-xs">
                      Add fresh produce, dairy, snacks, or household essentials to get started.
                    </p>
                  </div>
                  <Link
                    to="/shop"
                    onClick={() => setCartOpen(false)}
                    className="btn-primary text-xs"
                  >
                    Start Shopping
                  </Link>
                </div>
              ) : (
                cartItems.map((item) => {
                  const unitPrice = item.discountedPrice ?? item.price;
                  return (
                    <div
                      key={item.productId}
                      className="bg-white border border-slate-200 rounded-2xl p-3 shadow-soft flex gap-3 items-center"
                    >
                      <Link
                        to={`/product/${item.productId}`}
                        onClick={() => setCartOpen(false)}
                        className="w-16 h-16 rounded-xl overflow-hidden bg-[#FFFDF9] border border-slate-100 shrink-0"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </Link>

                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/product/${item.productId}`}
                          onClick={() => setCartOpen(false)}
                          className="text-xs font-bold text-slate-900 hover:text-emerald-700 line-clamp-1"
                        >
                          {item.name}
                        </Link>
                        <p className="text-[11px] text-slate-500 truncate">
                          {item.brand} {item.unit ? `• ${item.unit}` : ''}
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-lg bg-[#FAF8F2] border border-slate-200">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.productId, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="p-1.5 text-slate-600 hover:text-slate-900"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-bold text-slate-900">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.productId, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="p-1.5 text-slate-600 hover:text-slate-900"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="text-xs font-extrabold text-emerald-700">
                            {formatCurrency(unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        aria-label="Remove item"
                        className="p-1.5 text-slate-400 hover:text-rose-600 transition self-start"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Summary */}
            {cartItems.length > 0 && (
              <div className="p-5 border-t border-slate-200 bg-white space-y-4">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                    <span className="flex items-center gap-2 text-emerald-800 font-semibold">
                      <Tag className="w-3.5 h-3.5" />
                      {appliedCoupon.code} applied (-{formatCurrency(summary.discount)})
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-slate-600 hover:text-slate-900 underline text-[11px]"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Promo code (e.g. AVRION10)"
                      className="market-input py-2 text-xs"
                    />
                    <button type="submit" className="btn-outline py-2 px-3.5 text-xs shrink-0">
                      Apply
                    </button>
                  </form>
                )}

                {couponFeedback && (
                  <p
                    className={`text-[11px] font-medium ${
                      couponFeedback.ok ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {couponFeedback.message}
                  </p>
                )}

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-semibold text-slate-900">{formatCurrency(summary.subtotal)}</span>
                  </div>
                  {summary.discount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>Coupon Savings</span>
                      <span>-{formatCurrency(summary.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-600">
                    <span>Estimated Delivery</span>
                    <span className="font-semibold text-slate-900">
                      {summary.deliveryFee === 0 ? 'FREE' : formatCurrency(summary.deliveryFee)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-extrabold">
                    <span className="text-slate-900">Total</span>
                    <span className="text-emerald-800">{formatCurrency(summary.total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={proceedToCheckout}
                  className="btn-primary w-full py-3 text-sm"
                >
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
