import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { Mail, Lock, LogIn, KeyRound, AlertTriangle } from 'lucide-react';
import { auth, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { useStore } from '../store/useStore';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const location = useLocation();
  const addToast = useStore((s) => s.addToast);
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  async function handleEmailLogin(e) {
    e.preventDefault();
    setError('');
    if (!isFirebaseConfigured || !auth) {
      setError('Firebase Authentication is not configured yet. Add VITE_FIREBASE_* keys to .env.');
      return;
    }

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      addToast({
        type: 'success',
        title: 'Welcome back',
        message: 'Signed in to your AVRION SUPERMARKET account.',
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err?.message || 'Unable to sign in. Check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError('');
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      setError('Firebase Authentication is not configured yet.');
      return;
    }
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      addToast({
        type: 'success',
        title: 'Signed in with Google',
        message: 'Your cart and wishlist are synced.',
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err?.message || 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    setError('');
    setResetSent(false);
    if (!isFirebaseConfigured || !auth) {
      setError('Configure Firebase first to send password reset emails.');
      return;
    }
    if (!email.trim()) {
      setError('Enter your email address above, then click Forgot Password.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setResetSent(true);
      addToast({
        type: 'info',
        title: 'Reset email sent',
        message: `Check ${email.trim()} for password reset instructions.`,
      });
    } catch (err) {
      setError(err?.message || 'Could not send reset email.');
    }
  }

  return (
    <div className="bg-white border border-slate-200 shadow-card rounded-3xl p-6 sm:p-8 w-full max-w-md mx-auto space-y-6">
      <div className="text-center space-y-1.5">
        <h1 className="font-display font-bold text-2xl text-emerald-950">Welcome Back</h1>
        <p className="text-xs text-slate-500">
          Sign in to access saved addresses, orders, and cart sync.
        </p>
      </div>

      {!isFirebaseConfigured && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-orange-500" />
          <span>
            Firebase keys are not set in <code>.env</code> yet. Configure{' '}
            <code>VITE_FIREBASE_*</code> to enable live authentication.
          </span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {resetSent && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
          Password reset link sent to {email}.
        </div>
      )}

      <form onSubmit={handleEmailLogin} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="market-input pl-10"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-700">Password</label>
            <button
              type="button"
              onClick={handleForgotPassword}
              className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
            >
              <KeyRound className="w-3 h-3" /> Forgot password?
            </button>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="market-input pl-10"
            />
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full py-3">
          <LogIn className="w-4 h-4" />
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <div className="relative flex items-center justify-center">
        <span className="border-t border-slate-200 w-full" />
        <span className="px-3 text-[11px] font-semibold text-slate-400 bg-white shrink-0">OR</span>
        <span className="border-t border-slate-200 w-full" />
      </div>

      <button
        type="button"
        disabled={loading}
        onClick={handleGoogleLogin}
        className="btn-outline w-full py-2.5 text-xs"
      >
        Continue with Google
      </button>

      <p className="text-center text-xs text-slate-500">
        New to AVRION SUPERMARKET?{' '}
        <Link to="/signup" className="text-emerald-700 hover:text-emerald-800 font-bold">
          Create an account
        </Link>
      </p>
    </div>
  );
}
