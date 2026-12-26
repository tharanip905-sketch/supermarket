import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Mail, Lock, User, UserPlus, AlertTriangle } from 'lucide-react';
import { auth, db, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { useStore } from '../store/useStore';

export default function SignupForm() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const addToast = useStore((s) => s.addToast);

  async function handleSignup(e) {
    e.preventDefault();
    setError('');

    if (!isFirebaseConfigured || !auth || !db) {
      setError('Firebase Authentication is not configured yet. Add VITE_FIREBASE_* keys to .env.');
      return;
    }

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: fullName.trim() });

      await setDoc(doc(db, 'users', cred.user.uid), {
        uid: cred.user.uid,
        displayName: fullName.trim(),
        email: email.trim(),
        role: 'customer',
        addresses: [],
        createdAt: serverTimestamp(),
      });

      await sendEmailVerification(cred.user).catch(() => {});

      addToast({
        type: 'success',
        title: 'Account Created',
        message: 'Verification email sent. Welcome to AVRION SUPERMARKET!',
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignup() {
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
        title: 'Welcome to AVRION',
        message: 'Signed in with Google.',
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err?.message || 'Google sign-up failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white border border-slate-200 shadow-card rounded-3xl p-6 sm:p-8 w-full max-w-md mx-auto space-y-6">
      <div className="text-center space-y-1.5">
        <h1 className="font-display font-bold text-2xl text-emerald-950">Create Your Account</h1>
        <p className="text-xs text-slate-500">
          Join AVRION SUPERMARKET for synced carts, saved addresses, and live order tracking.
        </p>
      </div>

      {!isFirebaseConfigured && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-orange-500" />
          <span>
            Configure <code>VITE_FIREBASE_*</code> in <code>.env</code> to enable customer signup.
          </span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSignup} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ananya Sharma"
              className="market-input pl-10"
            />
          </div>
        </div>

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
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="market-input pl-10"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Confirm Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="market-input pl-10"
            />
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full py-3">
          <UserPlus className="w-4 h-4" />
          {loading ? 'Creating account...' : 'Create Customer Account'}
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
        onClick={handleGoogleSignup}
        className="btn-outline w-full py-2.5 text-xs"
      >
        Sign up with Google
      </button>

      <p className="text-center text-xs text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="text-emerald-700 hover:text-emerald-800 font-bold">
          Sign in
        </Link>
      </p>
    </div>
  );
}
