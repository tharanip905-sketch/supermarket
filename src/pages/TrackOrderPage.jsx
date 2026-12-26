import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Search, PackageSearch } from 'lucide-react';
import OrderTracking from '../components/OrderTracking';
import { fetchOrderById } from '../services/storeService';
import { isFirebaseConfigured } from '../lib/firebase';

export default function TrackOrderPage() {
  const { orderId: paramOrderId } = useParams();
  const navigate = useNavigate();

  const [lookupId, setLookupId] = useState(paramOrderId || '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!paramOrderId) {
      setOrder(null);
      return;
    }
    setLookupId(paramOrderId);
    if (!isFirebaseConfigured) {
      setError('Configure Firebase in .env to look up live orders in Firestore.');
      return;
    }
    setLoading(true);
    setError('');
    fetchOrderById(paramOrderId)
      .then((res) => {
        if (!res) {
          setError(`No order found with ID "${paramOrderId}" or you do not have permission to view it.`);
        }
        setOrder(res);
      })
      .catch((err) => {
        setError(err?.message || 'Unable to load order details.');
      })
      .finally(() => setLoading(false));
  }, [paramOrderId]);

  function handleSearch(e) {
    e.preventDefault();
    const cleaned = lookupId.trim();
    if (!cleaned) return;
    navigate(`/track-order/${encodeURIComponent(cleaned)}`);
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      <div className="bg-gradient-to-r from-emerald-50 via-white to-amber-50 border border-emerald-900/10 shadow-card rounded-3xl p-6 sm:p-8 space-y-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-orange-600">
            Live Order Status
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-emerald-950 mt-1">
            Track Your Order
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Enter your unique AVRION order ID to follow processing, packing, shipping, and delivery.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="e.g. NXR-20261226-1042"
              className="market-input pl-10"
            />
          </div>
          <button type="submit" className="btn-primary px-6 py-2.5">
            Track Order
          </button>
        </form>
      </div>

      {loading && (
        <div className="market-card rounded-3xl p-10 text-center text-sm text-slate-600">
          Fetching live order status...
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-3xl p-6 text-xs text-rose-700 font-medium">
          {error}
        </div>
      )}

      {!loading && !error && !order && !paramOrderId && (
        <div className="market-card rounded-3xl p-12 text-center space-y-3">
          <PackageSearch className="w-10 h-10 text-emerald-600 mx-auto" />
          <p className="text-sm font-bold text-slate-900">Ready to track</p>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Paste your order ID above or open any order directly from your Customer Dashboard.
          </p>
        </div>
      )}

      {order && <OrderTracking order={order} />}
    </div>
  );
}
