import { CheckCircle2, Clock, Package, Truck, XCircle } from 'lucide-react';
import { ORDER_STATUS_STEPS, formatCurrency, formatDate } from '../utils/format';

export default function OrderTracking({ order }) {
  if (!order) return null;

  const isCancelled = order.status === 'cancelled';
  const activeIdx = ORDER_STATUS_STEPS.findIndex((s) => s.key === order.status);

  const stepIcons = {
    processing: Clock,
    packed: Package,
    shipped: Truck,
    delivered: CheckCircle2,
  };

  return (
    <div className="bg-white border border-slate-200 shadow-card rounded-3xl p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            Order Reference
          </p>
          <h3 className="font-display font-bold text-lg text-slate-900">{order.id}</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Placed on {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold capitalize border ${
              isCancelled
                ? 'bg-rose-50 border-rose-200 text-rose-700'
                : order.status === 'delivered'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            {order.status}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#FAF8F2] border border-slate-200 text-slate-700">
            Payment: {order.paymentStatus === 'paid' ? 'Paid (Verified)' : order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentStatus}
          </span>
        </div>
      </div>

      {/* Step Timeline */}
      {isCancelled ? (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-center gap-3 text-rose-800 text-sm">
          <XCircle className="w-5 h-5 shrink-0" />
          <span>This order was cancelled. If you paid online, refund processing follows Razorpay standard timelines.</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {ORDER_STATUS_STEPS.map((step, index) => {
            const Icon = stepIcons[step.key] || Clock;
            const completed = activeIdx >= index;
            const current = activeIdx === index;

            return (
              <div
                key={step.key}
                className={`rounded-2xl p-4 border transition ${
                  completed
                    ? 'bg-emerald-50 border-emerald-300'
                    : 'bg-[#FAF8F2] border-slate-200 opacity-70'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Icon
                    className={`w-5 h-5 ${
                      completed ? 'text-emerald-700' : 'text-slate-400'
                    }`}
                  />
                  {current && (
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                  )}
                </div>
                <p className="text-xs font-bold text-slate-900">{step.label}</p>
                <p className="text-[11px] text-slate-600 mt-0.5">{step.description}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Items & Delivery Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
        <div className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
            Items ({order.items?.length || 0})
          </p>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {(order.items || []).map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[#FAF8F2] border border-slate-200"
              >
                <div className="min-w-0 pr-3">
                  <p className="text-slate-900 font-semibold truncate">{item.name}</p>
                  <p className="text-slate-500">Qty: {item.quantity}</p>
                </div>
                <span className="font-bold text-emerald-700 shrink-0">
                  {formatCurrency((item.unitPrice ?? item.price) * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3 text-xs bg-[#FAF8F2] rounded-2xl p-4 border border-slate-200">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
            Delivery & Total
          </p>
          <div className="text-slate-700 space-y-1">
            <p className="font-bold text-slate-900">{order.customerName}</p>
            <p>{order.phone}</p>
            <p className="text-slate-600">{order.shippingAddress}</p>
          </div>
          <div className="pt-2 border-t border-slate-200 space-y-1">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Discount</span>
                <span>-{formatCurrency(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Delivery</span>
              <span>{order.deliveryFee === 0 ? 'FREE' : formatCurrency(order.deliveryFee)}</span>
            </div>
            <div className="pt-1 border-t border-slate-200 flex justify-between text-sm font-extrabold text-emerald-900">
              <span>Total Amount</span>
              <span>{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
