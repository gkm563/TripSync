import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useSeo, screenAsset } from '../site/seo';
import { Logo } from '../marketing/components/Logo';

const GoogleMark = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29A7.2 7.2 0 0 1 4.89 12c0-.8.14-1.57.38-2.29V6.62H1.29A11.99 11.99 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.98-3.09Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.69 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
    />
  </svg>
);

const messageOf = (err: unknown) => {
  const e = err as { code?: string; message?: string };
  if (e?.code === 'auth/popup-closed-by-user' || e?.code === 'auth/cancelled-popup-request') {
    return 'Google sign-in was cancelled.';
  }
  return e?.message || 'Something went wrong. Please try again.';
};

export const AuthScreen = () => {
  useSeo({
    key: 'app',
    path: '/app/',
    title: 'TripSync Web Dashboard — Sign In',
    description: 'Sign in to the TripSync web dashboard with Google or email to manage trips, shared expenses and settlements.',
    noindex: true,
  });

  const { login, loginWithGoogle, registerUser, resetPassword, loading, error, clearError } = useAuthStore();

  const [view, setView] = useState<'auth' | 'reset'>('auth');
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');
  const [success, setSuccess] = useState('');

  const resetMessages = () => {
    setLocalError('');
    setSuccess('');
    if (error) clearError();
  };

  const switchMode = (next: 'signin' | 'signup') => {
    setMode(next);
    setView('auth');
    resetMessages();
  };

  const openReset = () => {
    setView('reset');
    resetMessages();
  };

  const closeReset = () => {
    setView('auth');
    resetMessages();
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    resetMessages();

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setLocalError('Enter a valid email address.');
      return;
    }

    try {
      if (view === 'reset') {
        const message = await resetPassword(email.trim());
        setSuccess(message);
        return;
      }

      if (mode === 'signup') {
        if (name.trim().length < 2) {
          setLocalError('Enter your name.');
          return;
        }
        if (password.length < 6) {
          setLocalError('Use at least 6 characters for the password.');
          return;
        }
        if (password !== confirm) {
          setLocalError('The two passwords do not match.');
          return;
        }
        await registerUser(name.trim(), email.trim(), password);
      } else {
        if (!password) {
          setLocalError('Enter your password.');
          return;
        }
        await login(email.trim(), password);
      }
    } catch (err) {
      setLocalError(messageOf(err));
    }
  };

  const onGoogle = async () => {
    resetMessages();
    try {
      await loginWithGoogle();
    } catch (err) {
      setLocalError(messageOf(err));
    }
  };

  const shownError = localError || error;

  return (
    <div className="auth">
      <aside className="auth__aside">
        <Logo />
        <div>
          <h1>One shared ledger for the whole trip.</h1>
          <p>
            Sign in to create trips, log shared expenses, approve as a group and settle in the fewest transfers. The
            same account works across the Android app and this web dashboard.
          </p>
        </div>
        <ul className="mk-check-list" style={{ marginTop: 0 }}>
          <li>
            <CheckCircle2 aria-hidden="true" /> Majority-vote approvals, not assumptions
          </li>
          <li>
            <CheckCircle2 aria-hidden="true" /> Settlement that minimises transfers
          </li>
          <li>
            <CheckCircle2 aria-hidden="true" /> No admin portal, no ads, no subscriptions
          </li>
        </ul>
        <img
          className="auth__shot"
          src={screenAsset('07-settlement', 540)}
          width={540}
          height={1170}
          alt="TripSync settlement screen with net balances and transfer suggestions"
          loading="eager"
          decoding="async"
        />
      </aside>

      <div className="auth__panel">
        <div className="auth__card">
          <div className="auth__top">
            <Logo />
            <Link className="auth__back" to="/">
              <ArrowLeft aria-hidden="true" /> Back to site
            </Link>
          </div>

          <h2>{view === 'reset' ? 'Reset your password' : mode === 'signin' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="auth__sub">
            {view === 'reset'
              ? 'Enter the email linked to your TripSync account. Firebase will send a secure reset link.'
              : mode === 'signin'
                ? 'Use Google or your email. New members can join a trip from an invite link too.'
                : 'One account for the Android app and the web dashboard. No card, no trial.'}
          </p>

          {view === 'auth' && (
            <div className="auth__tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signin'}
                className={mode === 'signin' ? 'is-active' : ''}
                onClick={() => switchMode('signin')}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                className={mode === 'signup' ? 'is-active' : ''}
                onClick={() => switchMode('signup')}
              >
                Create account
              </button>
            </div>
          )}

          {view === 'auth' && (
            <>
              <button type="button" className="auth__google" onClick={onGoogle} disabled={loading}>
                <GoogleMark />
                Continue with Google
              </button>
              <div className="auth__divider">or use email</div>
            </>
          )}

          {shownError && (
            <div className="auth__error" role="alert">
              <AlertCircle aria-hidden="true" />
              <span>{shownError}</span>
            </div>
          )}

          {success && (
            <div className="auth__success" role="status">
              <CheckCircle2 aria-hidden="true" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={onSubmit} noValidate>
            {view === 'auth' && mode === 'signup' && (
              <div className="auth__field">
                <label htmlFor="auth-name">Your name</label>
                <div className="auth__input-wrap">
                  <UserIcon aria-hidden="true" />
                  <input
                    id="auth-name"
                    className="auth__input"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      resetMessages();
                    }}
                    placeholder="Gautam Kumar Maurya"
                    autoComplete="name"
                    required
                  />
                </div>
              </div>
            )}

            <div className="auth__field">
              <label htmlFor="auth-email">Email</label>
              <div className="auth__input-wrap">
                <Mail aria-hidden="true" />
                <input
                  id="auth-email"
                  className="auth__input"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    resetMessages();
                  }}
                  placeholder="you@example.com"
                  autoComplete="email"
                  inputMode="email"
                  required
                />
              </div>
            </div>

            {view === 'auth' && (
              <div className="auth__field">
                <label htmlFor="auth-password">Password</label>
                <div className="auth__input-wrap">
                  <Lock aria-hidden="true" />
                  <input
                    id="auth-password"
                    className="auth__input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      resetMessages();
                    }}
                    placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    required
                  />
                  <button
                    type="button"
                    className="auth__eye"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                  </button>
                </div>
              </div>
            )}

            {view === 'auth' && mode === 'signup' && (
              <div className="auth__field">
                <label htmlFor="auth-confirm">Confirm password</label>
                <div className="auth__input-wrap">
                  <ShieldCheck aria-hidden="true" />
                  <input
                    id="auth-confirm"
                    className="auth__input"
                    type={showPassword ? 'text' : 'password'}
                    value={confirm}
                    onChange={(e) => {
                      setConfirm(e.target.value);
                      resetMessages();
                    }}
                    placeholder="Repeat the password"
                    autoComplete="new-password"
                    required
                  />
                </div>
              </div>
            )}

            {view === 'auth' && mode === 'signin' && (
              <div className="auth__row">
                <span className="mk-note">Use the password you set on mobile or web.</span>
                <button type="button" className="auth__link" onClick={openReset}>
                  Forgot password?
                </button>
              </div>
            )}

            <button type="submit" className="mk-btn mk-btn--primary mk-btn--block" disabled={loading}>
              {loading
                ? view === 'reset'
                  ? 'Sending reset link…'
                  : mode === 'signup'
                    ? 'Creating account…'
                    : 'Signing in…'
                : view === 'reset'
                  ? 'Send reset link'
                  : mode === 'signup'
                    ? 'Create account'
                    : 'Sign in'}
            </button>
          </form>

          {view === 'reset' ? (
            <p className="auth__switch">
              Remembered it?{' '}
              <button type="button" onClick={closeReset}>
                Back to sign in
              </button>
            </p>
          ) : (
            <p className="auth__switch">
              {mode === 'signin' ? "Don't have an account?" : 'Already have an account?'}{' '}
              <button type="button" onClick={() => switchMode(mode === 'signin' ? 'signup' : 'signin')}>
                {mode === 'signin' ? 'Create one' : 'Sign in'}
              </button>
            </p>
          )}

          <p className="auth__fine">
            By continuing you agree to the <Link to="/terms/">terms</Link> and{' '}
            <Link to="/privacy/">privacy policy</Link>. Trip data is visible only to members of your trip. There is no
            admin portal.
          </p>
        </div>
      </div>
    </div>
  );
};
