import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { AppView, TARGET_TRACK_OPTIONS } from '../types/study';

interface AuthPagesProps {
  mode: 'student-login' | 'student-signup' | 'admin-login';
  siteName: string;
  onNavigate: (view: AppView) => void;
}

function formatAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('auth/operation-not-allowed')) {
    return 'Email/Password sign-in is not enabled yet in Firebase Console (Authentication → Sign-in method → Email/Password). Please enable it or use Google Sign-In.';
  }
  if (raw.includes('auth/invalid-credential') || raw.includes('auth/wrong-password')) {
    return 'Invalid email or password. Please check your credentials and try again.';
  }
  if (raw.includes('auth/user-not-found')) {
    return 'No account found with this email address. Please sign up first.';
  }
  if (raw.includes('auth/email-already-in-use')) {
    return 'An account already exists with this email. Please sign in instead.';
  }
  if (raw.includes('auth/weak-password')) {
    return 'Password should be at least 6 characters long.';
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Google sign-in popup was closed before completion.';
  }
  return 'Authentication failed. Please verify your details and try again.';
}

export function StudentAuthPage({ mode, siteName, onNavigate }: AuthPagesProps) {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, sendResetPasswordEmail } = useAuth();
  const isSignup = mode === 'student-signup';

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [targetTrack, setTargetTrack] = useState(TARGET_TRACK_OPTIONS[1]);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleGoogle = async () => {
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      const { isAdminUser } = await signInWithGoogle(targetTrack);
      onNavigate(isAdminUser ? 'admin-panel' : 'student-dashboard');
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (isSignup) {
      if (!displayName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isSignup) {
        await signUpWithEmail(displayName, email, password, targetTrack);
        onNavigate('student-dashboard');
      } else {
        const { isAdminUser } = await signInWithEmail(email, password);
        onNavigate(isAdminUser ? 'admin-panel' : 'student-dashboard');
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email.trim()) {
      setError('Enter your registered email address first, then click Forgot Password.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await sendResetPasswordEmail(email);
      setInfo('Password reset link sent to your email address.');
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-950 mb-5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to {siteName}
        </button>

        <h1 className="text-2xl font-extrabold text-slate-950">
          {isSignup ? 'Create Student Account' : 'Student Login'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {isSignup
            ? 'Join Anish Study to track lessons, notes, and quiz progress.'
            : 'Sign in to continue your Class 9–UPSC or ITI Trade studies.'}
        </p>

        {/* Segmented Auth Mode Switch */}
        <div className="mt-5 grid grid-cols-2 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => {
              setError(null);
              setInfo(null);
              onNavigate('student-login');
            }}
            className={`py-2 text-xs font-semibold rounded-md transition-colors ${
              !isSignup ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setInfo(null);
              onNavigate('student-signup');
            }}
            className={`py-2 text-xs font-semibold rounded-md transition-colors ${
              isSignup ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'
            }`}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900 leading-relaxed">
            {error}
          </div>
        )}

        {info && (
          <div className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 leading-relaxed">
            {info}
          </div>
        )}

        <button
          type="button"
          disabled={submitting}
          onClick={() => void handleGoogle()}
          className="mt-5 w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 hover:bg-slate-50 transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          {isSignup ? 'Sign up with Google' : 'Continue with Google'}
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
          <div className="flex-1 h-px bg-slate-200" />
          <span>or use email</span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          {isSignup && (
            <>
              <div>
                <label htmlFor="student-name" className="block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  id="student-name"
                  type="text"
                  required
                  maxLength={100}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Enter your full name"
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600"
                />
              </div>

              <div>
                <label htmlFor="student-track" className="block text-xs font-semibold text-slate-700">
                  Class / Exam / ITI Trade
                </label>
                <select
                  id="student-track"
                  value={targetTrack}
                  onChange={(e) => setTargetTrack(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {TARGET_TRACK_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div>
            <label htmlFor="student-email" className="block text-xs font-semibold text-slate-700">
              Email Address
            </label>
            <input
              id="student-email"
              type="email"
              required
              autoComplete="email"
              maxLength={160}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="student-password" className="block text-xs font-semibold text-slate-700">
                Password
              </label>
              {!isSignup && (
                <button
                  type="button"
                  onClick={() => void handleResetPassword()}
                  className="text-xs font-medium text-amber-700 hover:text-amber-800"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <input
              id="student-password"
              type="password"
              required
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600"
            />
          </div>

          {isSignup && (
            <div>
              <label
                htmlFor="student-confirm-password"
                className="block text-xs font-semibold text-slate-700"
              >
                Confirm Password
              </label>
              <input
                id="student-confirm-password"
                type="password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors disabled:opacity-60"
          >
            {submitting
              ? 'Please wait...'
              : isSignup
                ? 'Create Student Account'
                : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Are you the website owner?</span>
          <button
            type="button"
            onClick={() => onNavigate('admin-login')}
            className="font-semibold text-slate-800 hover:text-amber-700 inline-flex items-center gap-1"
          >
            <Lock className="w-3 h-3" />
            Admin Login
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminLoginPage({
  siteName,
  onNavigate,
}: {
  siteName: string;
  onNavigate: (view: AppView) => void;
}) {
  const { signInWithGoogle, signInWithEmail, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleAdminGoogle = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const { isAdminUser } = await signInWithGoogle();
      if (!isAdminUser) {
        await logout();
        setError(
          'Access Denied: This Google account is not authorized as an administrator. Ordinary student accounts cannot open the Admin Panel.',
        );
        return;
      }
      onNavigate('admin-panel');
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const { isAdminUser } = await signInWithEmail(email, password);
      if (!isAdminUser) {
        await logout();
        setError(
          'Access Denied: This account does not have verified administrator privileges.',
        );
        return;
      }
      onNavigate('admin-panel');
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 text-slate-100">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white mb-5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to {siteName}
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Authorized Admin Portal</h1>
            <p className="text-xs text-slate-400">Separate secure sign-in for Anish Study admins</p>
          </div>
        </div>

        {error && (
          <div className="mt-5 p-3.5 rounded-lg bg-red-950/70 border border-red-800 text-xs text-red-200 leading-relaxed">
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={submitting}
          onClick={() => void handleAdminGoogle()}
          className="mt-6 w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-lg bg-white text-slate-950 text-sm font-semibold hover:bg-slate-100 transition-colors"
        >
          Sign in with Authorized Admin Google Account
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
          <div className="flex-1 h-px bg-slate-800" />
          <span>or admin email</span>
          <div className="flex-1 h-px bg-slate-800" />
        </div>

        <form onSubmit={(e) => void handleAdminEmail(e)} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-slate-300">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@anishstudy.in"
              className="mt-1 w-full px-3 py-2 text-sm bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold text-slate-300">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full px-3 py-2 text-sm bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-lg bg-amber-500 text-slate-950 text-sm font-bold hover:bg-amber-400 transition-colors disabled:opacity-60"
          >
            {submitting ? 'Verifying...' : 'Sign In as Administrator'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-800 text-center">
          <button
            type="button"
            onClick={() => onNavigate('student-login')}
            className="text-xs text-slate-400 hover:text-white"
          >
            Looking for Student Login? Go to Student Portal →
          </button>
        </div>
      </div>
    </div>
  );
}
