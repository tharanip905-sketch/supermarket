import { Printer, X, Store, Phone, Mail, CheckCircle2, Clock } from 'lucide-react';
import { ORDER_STATUS_LABELS, STORE_INFO, formatCurrency, formatDate } from '../utils/format';

export default function InvoiceModal({ order, open, onClose }) {
  if (!open || !order) return null;

  const billNo = order.billNumber || `BILL-${(order.id || 'AVR').replace(/[^A-Z0-9]/gi, '').slice(-8)}`;
  const items = order.items || [];
  const mrpTotal = items.reduce(
    (sum, item) => sum + Number(item.mrp ?? item.unitPrice ?? item.price ?? 0) * Number(item.quantity || 1),
    0
  );
  const subtotal = Number(order.subtotal ?? items.reduce((s, i) => s + Number(i.unitPrice ?? i.price ?? 0) * Number(i.quantity || 1), 0));
  const itemSavings = Math.max(0, mrpTotal - subtotal);
  const couponDiscount = Number(order.discount || 0);
  const totalPayable = Number(order.totalAmount ?? Math.max(0, subtotal - couponDiscount));
  const isPaid = order.paymentStatus === 'paid';
  const methodLabel =
    order.paymentMethod === 'cash_at_store' || order.paymentMethod === 'cod'
      ? 'Cash at Store'
      : 'Pay Online (Razorpay)';

  return (
    <div className="fixed inset-0 z-[90] flex items-start sm:items-center justify-center bg-slate-900/60 p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 my-2 sm:my-6">
        {/* Modal Actions (hidden on print) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 sm:py-4 bg-[#FAF8F2] border-b border-slate-200 sticky top-0 z-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Supermarket Tax Invoice &amp; Store Bill
            </p>
            <p className="text-sm font-extrabold text-slate-900">{billNo}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-primary py-2 px-4 text-xs"
            >
              <Printer className="w-4 h-4" /> Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Area */}
        <div id="avrion-printable-invoice" className="p-4 sm:p-8 space-y-5 sm:space-y-6 text-slate-800 bg-white">
          {/* Store Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-display font-black text-lg">
                  A
                </div>
                <div>
                  <h2 className="font-display font-extrabold text-xl text-emerald-950 tracking-tight">
                    {STORE_INFO.name}
                  </h2>
                  <p className="text-[11px] font-semibold text-emerald-700">
                    {STORE_INFO.branch}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-600 flex items-center gap-1.5 pt-1">
                <Store className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                {order.pickupStore || STORE_INFO.address}
              </p>
              <p className="text-xs text-slate-600 flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-emerald-600" /> {STORE_INFO.phone}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-emerald-600" /> {STORE_INFO.email}
                </span>
              </p>
              <p className="text-[11px] text-slate-500">GSTIN: {STORE_INFO.gstin}</p>
            </div>

            <div className="text-left sm:text-right space-y-1">
              <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
                Store Pickup Invoice
              </span>
              <p className="text-xs text-slate-500 pt-1">
                Bill No: <strong className="text-slate-900">{billNo}</strong>
              </p>
              <p className="text-xs text-slate-500">
                Order ID: <strong className="text-slate-900">{order.id}</strong>
              </p>
              <p className="text-xs text-slate-500">
                Date: <strong className="text-slate-900">{formatDate(order.createdAt)}</strong>
              </p>
              <p className="text-xs text-slate-500">
                Status:{' '}
                <strong className="text-emerald-800">
                  {ORDER_STATUS_LABELS[order.status] || order.status}
                </strong>
              </p>
            </div>
          </div>

          {/* Customer & Pickup Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF8F2] border border-slate-200 rounded-2xl p-4 text-xs">
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Billed To Customer
              </p>
              <p className="font-bold text-sm text-slate-900">{order.customerName || 'Valued Customer'}</p>
              <p className="text-slate-600">Phone: {order.phone || 'N/A'}</p>
              {order.customerEmail && <p className="text-slate-600">{order.customerEmail}</p>}
            </div>

            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Payment &amp; Pickup Details
              </p>
              <p className="text-slate-700">
                Method: <strong>{methodLabel}</strong>
              </p>
              <p className="flex items-center gap-1.5">
                Payment Status:{' '}
                {isPaid ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Paid
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-orange-700 font-bold">
                    <Clock className="w-3.5 h-3.5" /> Pay at Store Counter
                  </span>
                )}
              </p>
              {order.pickupSlot && (
                <p className="text-slate-600">Slot: {order.pickupSlot}</p>
              )}
              {order.razorpayPaymentId && (
                <p className="text-[11px] text-slate-500">Txn ID: {order.razorpayPaymentId}</p>
              )}
            </div>
          </div>

          {/* Itemized Bill Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-2xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-emerald-900 text-white">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">#</th>
                  <th className="py-2.5 px-3 font-semibold">Item Description</th>
                  <th className="py-2.5 px-3 font-semibold text-center">Qty</th>
                  <th className="py-2.5 px-3 font-semibold text-right">MRP</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Rate</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((item, idx) => {
                  const qty = Number(item.quantity || 1);
                  const rate = Number(item.unitPrice ?? item.price ?? 0);
                  const mrp = Number(item.mrp ?? rate);
                  const lineTotal = rate * qty;
                  return (
                    <tr key={`${item.productId || idx}-${idx}`}>
                      <td className="py-2.5 px-3 text-slate-500">{idx + 1}</td>
                      <td className="py-2.5 px-3">
                        <p className="font-semibold text-slate-900">{item.name}</p>
                        {(item.brand || item.weight) && (
                          <p className="text-[10px] text-slate-500">
                            {[item.brand, item.weight].filter(Boolean).join(' • ')}
                          </p>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center font-semibold">{qty}</td>
                      <td className="py-2.5 px-3 text-right text-slate-400">
                        {formatCurrency(mrp)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-700">
                        {formatCurrency(rate)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                        {formatCurrency(lineTotal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals Summary */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 pt-2 border-t border-slate-200">
            <div className="text-[11px] text-slate-500 space-y-1 max-w-xs">
              <p className="font-bold text-slate-700">Store Pickup Note:</p>
              <p>
                Present this Bill No ({billNo}) or Order ID ({order.id}) at the AVRION Store Pickup
                Desk to collect your packed groceries.
              </p>
            </div>

            <div className="w-full sm:w-64 space-y-1.5 text-xs bg-[#FAF8F2] border border-slate-200 rounded-2xl p-4">
              <div className="flex justify-between text-slate-600">
                <span>Total MRP</span>
                <span>{formatCurrency(mrpTotal)}</span>
              </div>
              {itemSavings > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Product Discounts</span>
                  <span>-{formatCurrency(itemSavings)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-700 font-semibold">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Coupon ({order.couponCode || 'PROMO'})</span>
                  <span>-{formatCurrency(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Store Pickup Fee</span>
                <span className="font-bold text-emerald-700">FREE</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-extrabold text-emerald-950">
                <span>Grand Total</span>
                <span>{formatCurrency(totalPayable)}</span>
              </div>
            </div>
          </div>

          <p className="text-center text-[11px] text-slate-400 pt-2 border-t border-dashed border-slate-200">
            Thank you for shopping at AVRION SUPERMARKET — Everything You Need, All in One Place.
          </p>
        </div>
      </div>
    </div>
  );
}
