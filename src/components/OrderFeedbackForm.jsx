import { useEffect, useState } from 'react';
import { CheckCircle2, MessageSquareHeart, Send, Star } from 'lucide-react';
import { fetchOrderFeedback, submitOrderFeedback } from '../services/storeService';
import { useStore } from '../store/useStore';

const ASPECTS = [
  { key: 'productQuality', label: 'Product Quality' },
  { key: 'pricing', label: 'Pricing & Offers' },
  { key: 'shoppingExperience', label: 'Shopping Experience' },
  { key: 'staffService', label: 'Staff Service' },
];

export default function OrderFeedbackForm({ order }) {
  const user = useStore((s) => s.user);
  const addToast = useStore((s) => s.addToast);

  const [existing, setExisting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [ratings, setRatings] = useState({
    productQuality: 5,
    pricing: 5,
    shoppingExperience: 5,
    staffService: 5,
  });
  const [comment, setComment] = useState('');

  useEffect(() => {
    let active = true;
    if (!order?.id) {
      setLoading(false);
      return;
    }
    fetchOrderFeedback(order.id)
      .then((res) => {
        if (active && res) setExisting(res);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [order?.id]);

  if (!order || order.status !== 'completed') return null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!user?.uid) {
      addToast({
        type: 'info',
        title: 'Sign In Required',
        message: 'Please sign in to submit order feedback.',
      });
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        orderId: order.id,
        billNumber: order.billNumber || '',
        userId: user.uid,
        customerName: order.customerName || user.displayName || 'Customer',
        ...ratings,
        overallRating: Number(
          (
            (ratings.productQuality +
              ratings.pricing +
              ratings.shoppingExperience +
              ratings.staffService) /
            4
          ).toFixed(1)
        ),
        comment: comment.trim(),
      };
      const id = await submitOrderFeedback(payload);
      setExisting({ id, ...payload });
      addToast({
        type: 'success',
        title: 'Thank You!',
        message: 'Your supermarket feedback has been shared with AVRION management.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Could Not Submit Feedback',
        message: err?.message || 'Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="bg-[#FAF8F2] border border-slate-200 rounded-2xl p-4 text-xs text-slate-500">
        Checking feedback status...
      </div>
    );
  }

  if (existing) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            Feedback Submitted — Thank You!
          </div>
          <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-white border border-emerald-200 text-emerald-800">
            Avg {existing.overallRating || 5} / 5 ★
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {ASPECTS.map((aspect) => (
            <div key={aspect.key} className="bg-white rounded-xl p-2.5 border border-emerald-100">
              <p className="text-[11px] text-slate-500">{aspect.label}</p>
              <p className="font-bold text-amber-500 mt-0.5">
                {'★'.repeat(existing[aspect.key] || 5)}
                <span className="text-slate-400 ml-1 text-[11px]">
                  ({existing[aspect.key] || 5}/5)
                </span>
              </p>
            </div>
          ))}
        </div>
        {existing.comment && (
          <p className="text-xs text-slate-700 bg-white rounded-xl p-3 border border-emerald-100">
            “{existing.comment}”
          </p>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#FAF8F2] border border-emerald-200 rounded-2xl p-5 space-y-4"
    >
      <div>
        <h4 className="font-display font-bold text-sm text-emerald-950 flex items-center gap-2">
          <MessageSquareHeart className="w-4 h-4 text-emerald-600" />
          Rate Your Completed Order &amp; Pickup Experience
        </h4>
        <p className="text-xs text-slate-600 mt-0.5">
          Your ratings go directly to the AVRION admin team to improve products, prices, and store service.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {ASPECTS.map((aspect) => {
          const val = ratings[aspect.key];
          return (
            <div
              key={aspect.key}
              className="bg-white rounded-xl p-3 border border-slate-200 flex items-center justify-between gap-2"
            >
              <span className="text-xs font-semibold text-slate-800">{aspect.label}</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRatings((r) => ({ ...r, [aspect.key]: star }))}
                    aria-label={`${aspect.label} ${star} stars`}
                    className="p-0.5 transition hover:scale-110"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        star <= val
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Written Feedback or Suggestions
        </label>
        <textarea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Tell us about product freshness, billing speed, pricing, or staff service..."
          className="market-input text-xs resize-none"
        />
      </div>

      <button type="submit" disabled={submitting} className="btn-primary text-xs">
        <Send className="w-3.5 h-3.5" />
        {submitting ? 'Submitting Feedback...' : 'Submit Feedback'}
      </button>
    </form>
  );
}
