import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CreditCard,
  ShieldCheck,
  Store,
  Clock,
  Tag,
  AlertTriangle,
  Wallet,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency, STORE_INFO } from '../utils/format';
import { isFirebaseConfigured, isRazorpayConfigured } from '../lib/firebase';
import {
  createCodOrderOnServer,
  createRazorpayOrderOnServer,
  verifyRazorpayPaymentOnServer,
} from '../services/storeService';

function loadRazorpaySdk() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutForm() {
  const navigate = useNavigate();
  const user = useStore((s) => s.user);
  const userProfile = useStore((s) => s.userProfile);
  const cartItems = useStore((s) => s.cartItems);
  const appliedCoupon = useStore((s) => s.appliedCoupon);
  const pickupSlot = useStore((s) => s.pickupSlot);
  const setPickupSlot = useStore((s) => s.setPickupSlot);
  const applyCouponCode = useStore((s) => s.applyCouponCode);
  const removeCoupon = useStore((s) => s.removeCoupon);
  const getCartSummary = useStore((s) => s.getCartSummary);
  const clearCart = useStore((s) => s.clearCart);
  const addToast = useStore((s) => s.addToast);

  const [customerName, setCustomerName] = useState(
    userProfile?.displayName || user?.displayName || ''
  );
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [customerNotes, setCustomerNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('pay_online'); // 'pay_online' | 'cash_at_store'
  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (userProfile) {
      setCustomerName((prev) => prev || userProfile.displayName || '');
      setPhone((prev) => prev || userProfile.phone || '');
    }
  }, [userProfile]);

  const summary = getCartSummary();

  function handleApplyCoupon(e) {
    e.preventDefault();
    const res = applyCouponCode(couponInput);
    setCouponMessage(res);
    if (res.ok) setCouponInput('');
  }

  function validateForm() {
    if (!customerName.trim() || customerName.trim().length < 2) {
      return 'Please enter your full name for store billing.';
    }
    if (!/^\+?[0-9\s-]{10,15}$/.test(phone.trim())) {
      return 'Please enter a valid 10–15 digit mobile number.';
    }
    if (!cartItems.length) {
      return 'Your shopping cart is empty.';
    }
    return null;
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    setError('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    if (!isFirebaseConfigured) {
      setError(
        'Live order placement and Razorpay verification require Firebase Cloud Functions. Configure .env and deploy functions/ to submit live store-pickup orders.'
      );
      return;
    }

    const orderPayload = {
      customerName: customerName.trim(),
      phone: phone.trim(),
      pickupSlot,
      pickupStore: STORE_INFO.branch,
      notes: customerNotes.trim(),
      fulfillmentType: 'store_pickup',
      couponCode: appliedCoupon?.code || null,
      items: cartItems.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
      })),
    };

    setSubmitting(true);
    try {
      if (paymentMethod === 'cash_at_store') {
        const result = await createCodOrderOnServer(orderPayload);
        clearCart();
        addToast({
          type: 'success',
          title: 'Store Pickup Order Placed',
          message: `Order ${result.orderId} sent to AVRION store counter.`,
        });
        navigate(`/track-order/${result.orderId}`);
        return;
      }

      if (!isRazorpayConfigured) {
        setError(
          'VITE_RAZORPAY_KEY_ID is not set in .env. Add your Razorpay Test Key ID to pay online.'
        );
        setSubmitting(false);
        return;
      }

      const sdkLoaded = await loadRazorpaySdk();
      if (!sdkLoaded) {
        throw new Error('Could not load Razorpay Checkout SDK.');
      }

      const serverOrder = await createRazorpayOrderOnServer(orderPayload);

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: serverOrder.amountPaise,
        currency: serverOrder.currency || 'INR',
        name: 'AVRION SUPERMARKET',
        description: `Store Pickup Order ${serverOrder.orderId}`,
        order_id: serverOrder.razorpayOrderId,
        prefill: {
          name: customerName.trim(),
          email: user?.email || '',
          contact: phone.trim(),
        },
        theme: {
          color: '#059669',
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            setError('Online payment was cancelled. Your order was not marked paid.');
          },
        },
        handler: async function (response) {
          try {
            const verifyResult = await verifyRazorpayPaymentOnServer({
              orderId: serverOrder.orderId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (verifyResult?.verified) {
              clearCart();
              addToast({
                type: 'success',
                title: 'Online Payment Verified',
                message: `Order ${serverOrder.orderId} is confirmed for store pickup!`,
              });
              navigate(`/track-order/${serverOrder.orderId}`);
            } else {
              setError('Server payment signature verification failed.');
            }
          } catch (verifyErr) {
            setError(verifyErr?.message || 'Payment verification failed on server.');
          } finally {
            setSubmitting(false);
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        setSubmitting(false);
        setError(resp?.error?.description || 'Razorpay payment failed.');
      });
      rzp.open();
    } catch (err) {
      setError(err?.message || 'Failed to place store pickup order.');
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-7 pb-16 lg:pb-0">
      <div className="lg:col-span-7 space-y-4 sm:space-y-6">
        {!isFirebaseConfigured && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-orange-500" />
            <div>
              <p className="font-bold">Server Verification Required</p>
              <p className="text-amber-800 mt-0.5">
                AVRION never fakes payment confirmations on the client. Configure Firebase Cloud Functions and Razorpay Test keys in <code>.env</code> to complete live orders.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-700">
            {error}
          </div>
        )}

        {/* Store Pickup Instructions Banner */}
        <div className="rounded-md bg-emerald-50 border border-emerald-200 p-4 sm:p-6 space-y-2.5 sm:space-y-3">
          <div className="flex items-center gap-2.5 text-emerald-900">
            <Store className="w-5 h-5 text-emerald-700" />
            <h2 className="font-display font-bold text-base">
              Store Pickup Instructions (No Home Delivery)
            </h2>
          </div>
          <p className="text-xs text-emerald-950 font-semibold">{STORE_INFO.branch}</p>
          <p className="text-xs text-slate-700">{STORE_INFO.address} • Hours: {STORE_INFO.hours}</p>
          <ul className="space-y-1.5 text-xs text-emerald-900 pt-1">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              Your order goes directly to our store packing counter once placed.
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              Wait for status <strong>&ldquo;Ready for Pickup&rdquo;</strong> on your Order Tracking page or notifications.
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              Show your Order ID or Bill Number at the Express Pickup Desk to collect your order.
            </li>
          </ul>
        </div>

        {/* Customer Billing Details */}
        <div className="market-card p-4 sm:p-6 space-y-4">
          <h2 className="font-display font-bold text-base text-slate-900">
            1. Customer Details for Billing
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Customer full name"
                className="market-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Mobile Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9876543210"
                className="market-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Preferred Store Pickup Slot
            </label>
            <div className="relative">
              <Clock className="w-4 h-4 text-emerald-700 absolute left-3.5 top-3" />
              <select
                value={pickupSlot}
                onChange={(e) => setPickupSlot(e.target.value)}
                className="market-input pl-10"
              >
                {STORE_INFO.pickupSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Packing Note (Optional)
            </label>
            <input
              type="text"
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              placeholder="e.g., Separate cold dairy & ice cream bag"
              className="market-input"
            />
          </div>
        </div>

        {/* Payment Method */}
        <div className="market-card p-4 sm:p-6 space-y-4">
          <h2 className="font-display font-bold text-base text-slate-900">
            2. Choose Payment Method
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPaymentMethod('pay_online')}
              className={`p-4 rounded-2xl border text-left transition ${
                paymentMethod === 'pay_online'
                  ? 'bg-emerald-50 border-emerald-500'
                  : 'bg-[#FAF8F2] border-slate-200 hover:bg-emerald-50/40'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                Pay Online
              </div>
              <p className="text-xs text-slate-600 mt-1">
                UPI, Cards, Netbanking via Razorpay (Server Verified)
              </p>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('cash_at_store')}
              className={`p-4 rounded-2xl border text-left transition ${
                paymentMethod === 'cash_at_store'
                  ? 'bg-amber-50 border-orange-500'
                  : 'bg-[#FAF8F2] border-slate-200 hover:bg-amber-50/40'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Wallet className="w-4 h-4 text-orange-500" />
                Cash at Store
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Pay cash or UPI at the AVRION counter during pickup
              </p>
            </button>
          </div>
        </div>
      </div>

      {/* Right Summary */}
      <div className="lg:col-span-5">
        <div className="market-card p-4 sm:p-6 space-y-4 sm:space-y-5 lg:sticky lg:top-28">
          <h2 className="font-display font-bold text-base text-slate-900">
            Pickup Bill Summary ({summary.itemCount} items)
          </h2>

          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <div
                key={item.productId}
                className="flex items-center justify-between gap-3 text-xs p-2.5 rounded-xl bg-[#FAF8F2] border border-slate-200"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-10 h-10 rounded-lg object-cover shrink-0 border border-slate-200"
                  />
                  <div className="min-w-0">
                    <p className="text-slate-900 font-semibold truncate">{item.name}</p>
                    <p className="text-slate-500">Qty: {item.quantity}</p>
                  </div>
                </div>
                <span className="font-bold text-emerald-700 shrink-0">
                  {formatCurrency((item.discountedPrice ?? item.price) * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {appliedCoupon ? (
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
              <span className="flex items-center gap-2 text-emerald-800 font-semibold">
                <Tag className="w-3.5 h-3.5" /> {appliedCoupon.code} applied
              </span>
              <button
                type="button"
                onClick={removeCoupon}
                className="text-slate-600 underline"
              >
                Remove
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Promo code (e.g. AVRION10)"
                className="market-input py-2 text-xs"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="btn-outline py-2 px-3.5 text-xs shrink-0"
              >
                Apply
              </button>
            </div>
          )}

          {couponMessage && (
            <p
              className={`text-[11px] font-medium ${
                couponMessage.ok ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {couponMessage.message}
            </p>
          )}

          <div className="space-y-2 pt-3 border-t border-slate-200 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Items Subtotal</span>
              <span className="font-semibold text-slate-900">{formatCurrency(summary.subtotal)}</span>
            </div>
            {summary.itemSavings > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>MRP Savings</span>
                <span>-{formatCurrency(summary.itemSavings)}</span>
              </div>
            )}
            {summary.discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Coupon Discount</span>
                <span>-{formatCurrency(summary.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Store Pickup</span>
              <span className="font-bold text-emerald-700">FREE (₹0)</span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-extrabold">
              <span className="text-slate-900">Final Payable Amount</span>
              <span className="text-emerald-800">{formatCurrency(summary.total)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !cartItems.length}
            className="btn-primary w-full py-3.5 text-sm"
          >
            <ShieldCheck className="w-4 h-4" />
            {submitting
              ? 'Placing Order...'
              : paymentMethod === 'pay_online'
              ? `Pay Online ${formatCurrency(summary.total)}`
              : `Confirm Cash at Store (${formatCurrency(summary.total)})`}

          </button>
        </div>
      </div>

      {/* Mobile Sticky Checkout Footer */}
      <div className="no-print lg:hidden fixed bottom-14 left-0 right-0 z-30 bg-white border-t border-slate-200 px-3 py-2 flex items-center justify-between gap-3 shadow-[0_-4px_12px_rgba(15,23,42,0.08)]">
        <div>
          <p className="text-[10px] font-semibold text-slate-500 uppercase">Payable</p>
          <p className="font-display font-extrabold text-base text-emerald-900">
            {formatCurrency(summary.total)}
          </p>
        </div>
        <button
          type="submit"
          disabled={submitting || !cartItems.length}
          className="btn-primary flex-1 py-2.5 text-xs font-extrabold"
        >
          <ShieldCheck className="w-4 h-4" />
          {submitting
            ? 'Placing...'
            : paymentMethod === 'pay_online'
            ? 'Pay Online Now'
            : 'Confirm Store Pickup'}
        </button>
      </div>
    </form>
  );
}
