import { Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const user = useStore((s) => s.user);
  const isAdmin = useStore((s) => s.isAdmin);
  const authLoading = useStore((s) => s.authLoading);
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="inline-flex items-center gap-3 bg-white border border-slate-200 shadow-card px-5 py-3 rounded-2xl text-sm font-medium text-slate-700">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-ping" />
          Verifying session...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20">
        <div className="bg-white border border-rose-200 shadow-card rounded-3xl p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-display font-bold text-xl text-slate-900">
            Admin Authorization Required
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Your account does not hold administrator privileges. Admin roles are granted strictly
            by a Firebase administrator via custom claims or Firestore security rules.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
