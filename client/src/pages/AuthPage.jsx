import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Check,
  ShieldCheck,
  Activity,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Brand from '../components/common/Brand';
export default function AuthPage({ register = false }) {
  const { user, authenticate } = useAuth();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (user) return <Navigate to="/" replace />;
  async function submit(event) {
    event.preventDefault();
    setError('');
    const data = Object.fromEntries(new FormData(event.currentTarget));
    if (register && !data.name.trim())
      return setError('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()))
      return setError('Please enter a valid email address.');
    if (
      data.password.length < 8 ||
      new TextEncoder().encode(data.password).length > 72
    )
      return setError(
        'Password must be at least 8 characters and no more than 72 UTF-8 bytes.',
      );
    if (register && data.password !== data.confirmPassword)
      return setError('Passwords do not match.');
    setBusy(true);
    try {
      await authenticate(register ? 'register' : 'login', data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <aside className="auth-story">
        <Brand />
        <div className="auth-copy">
          <span className="eyebrow">A LITTLE HABIT. A CLEARER PICTURE.</span>
          <h1>
            Your health,
            <br />
            one reading
            <br />
            at a time<span>.</span>
          </h1>
          <p>
            Track your glucose. Understand your health.
            <br />A simpler way to keep your daily readings together.
          </p>
          <div className="sample-card">
            <div className="flex items-center gap-3">
              <span className="soft-icon">
                <Activity size={22} />
              </span>
              <div>
                <strong>Small steps, everyday</strong>
                <div className="muted text-sm">
                  Build a record you can look back on.
                </div>
              </div>
            </div>
            <div className="mini-bars" aria-hidden="true">
              {[38, 56, 44, 70, 51, 64, 48, 77, 62, 85, 66, 80].map(
                (height, i) => (
                  <i key={i} style={{ height: `${height}%` }} />
                ),
              )}
            </div>
            <div className="flex justify-between text-xs muted">
              <span>CONSISTENCY OVER PERFECTION</span>
              <Check size={15} />
            </div>
          </div>
        </div>
        <p className="auth-footer">
          <ShieldCheck size={17} /> Private by design. Your readings stay yours.
        </p>
      </aside>
      <main className="auth-main">
        <div className="auth-form-wrap">
          <div className="mobile-brand">
            <Brand />
          </div>
          <span className="eyebrow">YOUR PERSONAL GLUCOSE JOURNAL</span>
          <h2>{register ? 'Start your journey' : 'Welcome back'}</h2>
          <p className="muted mb-8">
            {register
              ? 'Create an account. Make space for a healthier habit.'
              : 'A little check-in goes a long way. Let’s get started.'}
          </p>
          <form onSubmit={submit} noValidate>
            {register && (
              <label>
                Full name
                <input
                  name="name"
                  autoComplete="name"
                  maxLength={100}
                  placeholder="Your full name"
                  required
                />
              </label>
            )}
            <label>
              Email address
              <input
                name="email"
                type="email"
                autoComplete="email"
                maxLength={255}
                placeholder="you@example.com"
                required
              />
            </label>
            <label>
              Password
              <div className="password-input">
                <input
                  name="password"
                  type={show ? 'text' : 'password'}
                  autoComplete={register ? 'new-password' : 'current-password'}
                  placeholder="At least 8 characters"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  aria-label={show ? 'Hide password' : 'Show password'}
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>
            {register && (
              <label>
                Confirm password
                <input
                  name="confirmPassword"
                  type={show ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  required
                />
              </label>
            )}
            {error && (
              <div className="alert error" role="alert">
                {error}
              </div>
            )}
            <button className="btn primary auth-submit" disabled={busy}>
              {busy ? 'Please wait…' : register ? 'Create account' : 'Log in'}
              <ArrowRight size={18} />
            </button>
          </form>
          <p className="auth-switch">
            {register ? 'Already have an account?' : 'New to Sweety?'}{' '}
            <Link to={register ? '/login' : '/register'}>
              {register ? 'Log in' : 'Create an account'}
            </Link>
          </p>
          <p className="disclaimer">
            A personal tracking tool. Not medical advice or a diagnosis.
          </p>
        </div>
      </main>
    </div>
  );
}
