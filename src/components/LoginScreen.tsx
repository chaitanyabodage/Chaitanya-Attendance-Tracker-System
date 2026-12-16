import { useState, type FormEvent } from 'react';
import { FirebaseError } from 'firebase/app';
import { ShieldCheck, BookOpen } from 'lucide-react';
import { registerWithEmail, signInWithEmail, signInWithGoogle } from '../lib/firebase';
import AmbientBackground from './AmbientBackground';
import ThemeSelector from './ThemeSelector';
import { AppTheme } from '../types';

interface LoginScreenProps {
  theme: AppTheme;
  onThemeChange: (theme: AppTheme) => void;
}

function getAuthErrorMessage(error: unknown) {
  if (error instanceof Error && error.message === 'INVALID_NAME') {
    return 'Enter a name between 2 and 80 characters.';
  }
  if (error instanceof Error && error.message === 'PASSWORD_TOO_SHORT') {
    return 'Choose a password with at least 12 characters.';
  }
  if (error instanceof Error && error.message === 'EMAIL_NOT_VERIFIED') {
    return 'Verify your email using the link we sent, then sign in again. We sent a fresh verification link.';
  }

  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'auth/email-already-in-use':
        return 'An account may already use this email. Try signing in instead.';
      case 'auth/invalid-email':
        return 'Enter a valid email address.';
      case 'auth/weak-password':
        return 'Choose a stronger password with at least 12 characters.';
      case 'auth/invalid-credential':
        return 'The email or password is incorrect.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Please wait a while and try again.';
      case 'auth/operation-not-allowed':
        return 'Email/password sign-in is not enabled in Firebase Authentication yet.';
      case 'auth/network-request-failed':
        return 'Network error. Check your connection and try again.';
      default:
        return 'Authentication could not be completed. Please try again.';
    }
  }

  return 'Authentication could not be completed. Please try again.';
}

export default function LoginScreen({ theme, onThemeChange }: LoginScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleEmailSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setNotice('');

    if (mode === 'register' && password !== confirmPassword) {
      setErrorMessage('Your passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'register') {
        await registerWithEmail(name, email, password);
        setPassword('');
        setConfirmPassword('');
        setNotice('Account created. Verify your email using the link we sent before signing in.');
      } else {
        await signInWithEmail(email, password);
      }
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogin = async () => {
    setErrorMessage('');
    setNotice('');
    setIsSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div data-theme={theme} className="luxury-canvas relative isolate min-h-screen flex flex-col items-center justify-center p-4">
      <AmbientBackground />
      <div className="surface-3d relative z-10 max-w-md w-full bg-slate-900 border border-white/10 rounded-3xl p-8 shadow-2xl overflow-hidden">
        {/* Decorative Background */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.15),transparent_50%)] pointer-events-none" />     <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(56,189,248,0.1),transparent_50%)] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="mb-6 self-end">
            <ThemeSelector theme={theme} onThemeChange={onThemeChange} />
          </div>
          <div className="h-20 w-20 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-indigo-500/10">
            <BookOpen className="h-10 w-10 text-indigo-400" />
          </div>
          
          <h1 className="text-3xl font-extrabold text-white mb-2 tracking-tight">
            {mode === 'register' ? 'Create your account' : 'Chaitanya Attendance Tracker'}
          </h1>
          <p className="text-slate-400 mb-6 font-medium">
            {mode === 'register'
              ? 'Create a private account to keep your attendance synced securely.'
              : 'Sign in to sync your classes, schedules, and attendance history securely to the cloud.'}
          </p>
          
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleLogin}
            className="w-full bg-white hover:bg-slate-100 disabled:opacity-60 text-slate-900 font-bold py-3.5 px-6 rounded-xl transition duration-300 transform hover:-translate-y-1 shadow-xl flex items-center justify-center space-x-3 group"
          >
            <ShieldCheck className="h-5 w-5 text-indigo-600" />
            <span>Continue with Google</span>
          </button>

          <div className="my-5 flex w-full items-center gap-3 text-[10px] uppercase tracking-widest text-slate-500">
            <span className="h-px flex-1 bg-white/10" />
            <span>Or use email</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <form onSubmit={handleEmailSubmit} className="w-full space-y-3 text-left">
            {mode === 'register' && (
              <label className="block text-xs font-medium text-slate-300">
                Full name
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={80}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 outline-none focus:border-amber-300/60 focus:ring-2 focus:ring-amber-300/15"
                  placeholder="Your name"
                />
              </label>
            )}
            <label className="block text-xs font-medium text-slate-300">
              Email address
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 outline-none focus:border-amber-300/60 focus:ring-2 focus:ring-amber-300/15"
                placeholder="you@example.com"
              />
            </label>
            <label className="block text-xs font-medium text-slate-300">
              Password
              <input
                type="password"
                name="password"
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                required
                minLength={mode === 'register' ? 12 : 1}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 outline-none focus:border-amber-300/60 focus:ring-2 focus:ring-amber-300/15"
                placeholder={mode === 'register' ? 'At least 12 characters' : 'Your password'}
              />
            </label>
            {mode === 'register' && (
              <label className="block text-xs font-medium text-slate-300">
                Confirm password
                <input
                  type="password"
                  name="confirm-password"
                  autoComplete="new-password"
                  required
                  minLength={12}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 outline-none focus:border-amber-300/60 focus:ring-2 focus:ring-amber-300/15"
                  placeholder="Re-enter your password"
                />
              </label>
            )}

            {errorMessage && (
              <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/10 px-3 py-2 text-xs text-rose-200">
                {errorMessage}
              </p>
            )}
            {notice && (
              <p role="status" className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs text-emerald-200">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl border border-amber-200/20 bg-linear-to-r from-amber-200/15 to-violet-300/15 py-3 text-sm font-semibold text-amber-100 shadow-lg shadow-black/20 transition hover:border-amber-100/40 hover:from-amber-200/20 hover:to-violet-300/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Sign in with email'}
            </button>
          </form>

          <p className="mt-5 text-xs text-slate-400">
            {mode === 'register' ? 'Already registered?' : 'New here?'}{' '}
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'register' ? 'login' : 'register');
                setErrorMessage('');
                setNotice('');
              }}
              className="font-semibold text-amber-200 underline-offset-4 hover:underline"
            >
              {mode === 'register' ? 'Sign in' : 'Create an account'}
            </button>
          </p>

          <p className="text-xs text-slate-500 mt-5">
            Passwords are handled by Firebase Authentication and are never saved in attendance records. Verify your email before using the tracker.
          </p>
        </div>
      </div>
    </div>
  );
}
