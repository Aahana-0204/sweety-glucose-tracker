import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Eye, EyeOff, Save, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function formatInstant(value) {
  return value
    ? new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Kolkata',
      }).format(new Date(value)) + ' IST'
    : 'Not available';
}

export default function Account() {
  const { user, updateAccount } = useAuth();
  const { notify } = useOutletContext();
  const demo = user.email === 'demo@sweety.local';
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const dirty =
    name !== user.name ||
    email !== user.email ||
    Boolean(newPassword || confirmation);
  function reset() {
    setName(user.name);
    setEmail(user.email);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmation('');
    setError('');
  }
  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!name.trim() || name.trim().length > 100)
      return setError('Please enter a name of 1–100 characters.');
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      email.trim().length > 255
    )
      return setError('Please enter a valid email address.');
    if (!currentPassword)
      return setError('Enter your current password to save account changes.');
    if (
      newPassword &&
      (newPassword.length < 8 ||
        new TextEncoder().encode(newPassword).length > 72)
    )
      return setError(
        'New password must be at least 8 characters and no more than 72 UTF-8 bytes.',
      );
    if (newPassword !== confirmation)
      return setError('New passwords do not match.');
    setBusy(true);
    try {
      const updated = await updateAccount({
        name,
        email,
        current_password: currentPassword,
        new_password: newPassword,
      });
      setName(updated.name);
      setEmail(updated.email);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmation('');
      notify(
        newPassword
          ? 'Account saved. Password changed and older sessions revoked.'
          : 'Account details saved successfully.',
      );
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR ACCOUNT</span>
          <h1>Account settings</h1>
          <p className="muted">
            Update your saved profile and sign-in details.
          </p>
        </div>
      </div>
      <div className="account-grid">
        <section className="panel account-form-panel">
          <h2>Profile and security</h2>
          <p className="muted text-sm">
            Your current password confirms changes. Leave the new password blank
            to keep it.
          </p>
          {demo && (
            <p className="account-demo-note">
              You can update the shared demo name. Its public email and password
              are protected; use Create my own journal to manage personal
              credentials.
            </p>
          )}
          <form onSubmit={submit} noValidate>
            <label htmlFor="account-name">Full name</label>
            <input
              id="account-name"
              autoComplete="name"
              maxLength={100}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setError('');
              }}
              disabled={busy}
              required
            />
            <label htmlFor="account-email">Email address</label>
            <input
              id="account-email"
              type="email"
              autoComplete="email"
              maxLength={255}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError('');
              }}
              readOnly={demo}
              disabled={busy}
              required
            />
            <label htmlFor="account-current-password">Current password</label>
            <input
              id="account-current-password"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => {
                setCurrentPassword(event.target.value);
                setError('');
              }}
              disabled={busy}
              required
            />
            {!demo && (
              <>
                <label htmlFor="account-new-password">
                  New password (optional)
                </label>
                <input
                  id="account-new-password"
                  type={show ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => {
                    setNewPassword(event.target.value);
                    setError('');
                  }}
                  disabled={busy}
                  aria-describedby="account-password-help"
                />
                <p id="account-password-help" className="muted text-xs">
                  8+ characters, at most 72 UTF-8 bytes. Changing your password
                  revokes older sessions.
                </p>
                <label htmlFor="account-confirm-password">
                  Confirm new password
                </label>
                <input
                  id="account-confirm-password"
                  type={show ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmation}
                  onChange={(event) => {
                    setConfirmation(event.target.value);
                    setError('');
                  }}
                  disabled={busy}
                />
              </>
            )}
            <button
              className="text-link password-visibility"
              type="button"
              onClick={() => setShow(!show)}
              aria-pressed={show}
            >
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
              {show ? 'Hide passwords' : 'Show passwords'}
            </button>
            {error && (
              <div className="alert error" role="alert">
                {error}
              </div>
            )}
            <div className="account-actions">
              <button
                className="btn secondary"
                type="button"
                disabled={busy || (!dirty && !currentPassword)}
                onClick={reset}
              >
                Discard changes
              </button>
              <button className="btn primary" disabled={busy || !dirty}>
                <Save size={16} />
                {busy ? 'Saving…' : 'Save account changes'}
              </button>
            </div>
          </form>
        </section>
        <aside className="panel account-summary">
          <div className="avatar">
            <UserRound size={23} />
          </div>
          <h2>{user.name}</h2>
          <p className="muted account-email">{user.email}</p>
          <dl>
            <dt>Account type</dt>
            <dd>{demo ? 'Shared synthetic demo' : 'Personal journal'}</dd>
            <dt>Joined</dt>
            <dd>{formatInstant(user.created_at)}</dd>
            <dt>Last profile update</dt>
            <dd>{formatInstant(user.updated_at)}</dd>
          </dl>
          <p className="muted text-sm">
            Profile changes keep your readings attached to this account. Your
            new email is used for the next sign-in.
          </p>
        </aside>
      </div>
    </>
  );
}
