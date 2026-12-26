import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CreditCard,
  Truck,
  ShieldCheck,
  MapPin,
  Tag,
  AlertTriangle,
  Wallet,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../utils/format';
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
  const deliveryMethod = useStore((s) => s.deliveryMethod);
  const setDeliveryMethod = useStore((s) => s.setDeliveryMethod);
  const applyCouponCode = useStore((s) => s.applyCouponCode);
  const removeCoupon = useStore((s) => s.removeCoupon);
  const getCartSummary = useStore((s) => s.getCartSummary);
  const clearCart = useStore((s) => s.clearCart);
  const addToast = useStore((s) => s.addToast);

  const [customerName, setCustomerName] = useState(
    userProfile?.displayName || user?.displayName || ''
  );
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [address, setAddress] = useState(userProfile?.addresses?.[0]?.line || '');
  const [city, setCity] = useState(userProfile?.addresses?.[0]?.city || '');
  const [pincode, setPincode] = useState(userProfile?.addresses?.[0]?.pincode || '');
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (userProfile) {
      setCustomerName((prev) => prev || userProfile.displayName || '');
      setPhone((prev) => prev || userProfile.phone || '');
      const primaryAddr = userProfile.addresses?.[0];
      if (primaryAddr) {
        setAddress((prev) => prev || primaryAddr.line || '');
        setCity((prev) => prev || primaryAddr.city || '');
        setPincode((prev) => prev || primaryAddr.pincode || '');
      }
    }
  }, [userProfile]);

  const summary = getCartSummary();

  function handleSelectSavedAddress(addr) {
    setAddress(addr.line || '');
    setCity(addr.city || '');
    setPincode(addr.pincode || '');
  }

  function handleApplyCoupon(e) {
    e.preventDefault();
    const res = applyCouponCode(couponInput);
    setCouponMessage(res);
    if (res.ok) setCouponInput('');
  }

  function validateForm() {
    if (!customerName.trim() || customerName.trim().length < 2) {
      return 'Please enter the recipient full name.';
    }
    if (!/^\+?[0-9\s-]{10,15}$/.test(phone.trim())) {
      return 'Please enter a valid 10–15 digit phone number.';
    }
    if (!address.trim() || !city.trim() || !/^[0-9]{5,6}$/.test(pincode.trim())) {
      return 'Please complete street address, city, and valid postal code.';
    }
    if (!cartItems.length) {
      return 'Your cart is empty.';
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
        'Backend order & payment verification require Firebase Cloud Functions. Configure .env and deploy functions/ to place live orders.'
      );
      return;
    }

    const fullAddress = `${address.trim()}, ${city.trim()} - ${pincode.trim()}`;
    const orderPayload = {
      customerName: customerName.trim(),
      phone: phone.trim(),
      shippingAddress: fullAddress,
      deliveryMethod,
      couponCode: appliedCoupon?.code || null,
      items: cartItems.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
      })),
    };

    setSubmitting(true);
    try {
      if (paymentMethod === 'cod') {
        const result = await createCodOrderOnServer(orderPayload);
        clearCart();
        addToast({
          type: 'success',
          title: 'Order Confirmed',
          message: `COD Order ${result.orderId} created.`,
        });
        navigate(`/track-order/${result.orderId}`);
        return;
      }

      if (!isRazorpayConfigured) {
        setError(
          'VITE_RAZORPAY_KEY_ID is not set in .env. Add your Razorpay Test Key ID to launch Razorpay Checkout.'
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
        description: `Order ${serverOrder.orderId}`,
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
            setError('Payment window closed before completion. Order remains unpaid.');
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
                title: 'Payment Verified',
                message: `Order ${serverOrder.orderId} is confirmed!`,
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
      setError(err?.message || 'Failed to initiate order.');
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-7 space-y-6">
        {!isFirebaseConfigured && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-orange-500" />
            <div>
              <p className="font-bold">Server Verification Required</p>
              <p className="text-amber-800 mt-0.5">
                AVRION never fakes payment confirmations on the client. Configure Firebase Cloud Functions and Razorpay Test keys in <code>.env</code> to complete live test orders.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-700">
            {error}
          </div>
        )}

        {userProfile?.addresses?.length > 0 && (
          <div className="market-card p-5 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5" /> Saved Addresses
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {userProfile.addresses.map((addr, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectSavedAddress(addr)}
                  className="text-left p-3 rounded-xl bg-[#FAF8F2] border border-slate-200 hover:border-emerald-500 text-xs transition"
                >
                  <p className="font-bold text-slate-900">{addr.label || `Address ${idx + 1}`}</p>
                  <p className="text-slate-600 line-clamp-1 mt-0.5">{addr.line}</p>
                  <p className="text-slate-500">
                    {addr.city} - {addr.pincode}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="market-card p-6 space-y-4">
          <h2 className="font-display font-bold text-base text-slate-900">
            1. Customer & Delivery Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Recipient name"
                className="market-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone Number</label>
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
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Delivery Address</label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House / Flat, Building, Street"
              className="market-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">City</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Bengaluru"
                className="market-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">PIN Code</label>
              <input
                type="text"
                required
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="560038"
                className="market-input"
              />
            </div>
          </div>
        </div>

        <div className="market-card p-6 space-y-4">
          <h2 className="font-display font-bold text-base text-slate-900">
            2. Delivery Options
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setDeliveryMethod('standard')}
              className={`p-4 rounded-2xl border text-left transition ${
                deliveryMethod === 'standard'
                  ? 'bg-emerald-50 border-emerald-500'
                  : 'bg-[#FAF8F2] border-slate-200 hover:bg-emerald-50/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-emerald-600" /> Standard Delivery
                </span>
                <span className="text-xs font-extrabold text-emerald-700">
                  {summary.subtotal - summary.discount >= 999 ? 'FREE' : '₹79'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">Same-day / Next-morning slot</p>
            </button>

            <button
              type="button"
              onClick={() => setDeliveryMethod('express')}
              className={`p-4 rounded-2xl border text-left transition ${
                deliveryMethod === 'express'
                  ? 'bg-amber-50 border-orange-500'
                  : 'bg-[#FAF8F2] border-slate-200 hover:bg-amber-50/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-orange-500" /> Express 90-Min
                </span>
                <span className="text-xs font-extrabold text-orange-600">
                  {summary.subtotal - summary.discount >= 1999 ? '₹79' : '₹149'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">Priority fresh dispatch</p>
            </button>
          </div>
        </div>

        <div className="market-card p-6 space-y-4">
          <h2 className="font-display font-bold text-base text-slate-900">
            3. Payment Method
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPaymentMethod('razorpay')}
              className={`p-4 rounded-2xl border text-left transition ${
                paymentMethod === 'razorpay'
                  ? 'bg-emerald-50 border-emerald-500'
                  : 'bg-[#FAF8F2] border-slate-200 hover:bg-emerald-50/40'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                Razorpay (Test Mode)
              </div>
              <p className="text-xs text-slate-600 mt-1">
                UPI, Cards, Netbanking • Server verified
              </p>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('cod')}
              className={`p-4 rounded-2xl border text-left transition ${
                paymentMethod === 'cod'
                  ? 'bg-amber-50 border-orange-500'
                  : 'bg-[#FAF8F2] border-slate-200 hover:bg-amber-50/40'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Wallet className="w-4 h-4 text-orange-500" />
                Cash on Delivery
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Pay by cash or UPI at your doorstep
              </p>
            </button>
          </div>
        </div>
      </div>

      {/* Right Summary */}
      <div className="lg:col-span-5">
        <div className="market-card rounded-3xl p-6 space-y-5 sticky top-28">
          <h2 className="font-display font-bold text-base text-slate-900">
            Order Summary ({summary.itemCount} items)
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
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900">{formatCurrency(summary.subtotal)}</span>
            </div>
            {summary.discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Coupon Discount</span>
                <span>-{formatCurrency(summary.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Delivery Fee</span>
              <span className="font-semibold text-slate-900">
                {summary.deliveryFee === 0 ? 'FREE' : formatCurrency(summary.deliveryFee)}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-extrabold">
              <span className="text-slate-900">Total Payable</span>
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
              ? 'Processing...'
              : paymentMethod === 'razorpay'
              ? `Pay ${formatCurrency(summary.total)} via Razorpay`
              : `Confirm COD Order (${formatCurrency(summary.total)})`}
          </button>
        </div>
      </div>
    </form>
  );
}
