import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  List,
  ChartNoAxesCombined,
  LogOut,
  ShieldCheck,
  Plus,
  CalendarDays,
  RefreshCw,
  UserRound,
} from 'lucide-react';
import Brand from '../common/Brand';
import Modal from '../common/Modal';
import ReadingForm from '../readings/ReadingForm';
import Toast from '../common/Toast';
import { useAuth } from '../../context/AuthContext';
import { formatDate, today } from '../../utils/dates';
import { useJournalRefresh } from '../../hooks/useJournalRefresh';
export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const demo = user.email === 'demo@sweety.local';
  const [leavingDemo, setLeavingDemo] = useState(false);
  const [modal, setModal] = useState(null);
  const { revision, refresh: refreshJournal } = useJournalRefresh();
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const notify = (message, kind = 'success') => setNotice({ message, kind });
  const openReading = (reading = {}) => setModal(reading);
  const refresh = (message) => {
    refreshJournal();
    if (message) notify(message);
  };
  useEffect(() => {
    const shortcut = (event) => {
      if (
        event.key.toLowerCase() !== 'n' ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.target?.closest?.(
          'input, textarea, select, [contenteditable="true"]',
        ) ||
        document.querySelector('dialog[open]')
      )
        return;
      event.preventDefault();
      setModal({});
    };
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);
  const title =
    location.pathname === '/readings'
      ? 'Readings'
      : location.pathname === '/reports'
        ? 'Reports'
        : location.pathname === '/account'
          ? 'Account'
          : 'Overview';
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand />
        <div className="nav-label">YOUR WORKSPACE</div>
        <nav aria-label="Main navigation">
          {[
            ['/', LayoutDashboard, 'Dashboard'],
            ['/readings', List, 'Readings'],
            ['/reports', ChartNoAxesCombined, 'Reports'],
            ['/account', UserRound, 'Account'],
          ].map(([to, Icon, label]) => (
            <NavLink key={to} to={to} end={to === '/'}>
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-note">
            <ShieldCheck size={23} />
            <strong>{demo ? 'Shared demo.' : 'Just for you.'}</strong>
            <p>
              {demo
                ? 'Synthetic readings shared by everyone using this demo account.'
                : 'Your saved readings and daily progress.'}
            </p>
          </div>
          <NavLink
            to="/account"
            className="profile"
            aria-label="Manage account"
          >
            <div className="avatar">{user.name[0].toUpperCase()}</div>
            <div className="profile-name">
              <strong>{user.name}</strong>
              <span>{demo ? 'Shared demo account' : user.email}</span>
            </div>
          </NavLink>
          <button
            className="logout"
            onClick={() =>
              logout().catch((error) => notify(error.message, 'error'))
            }
          >
            <LogOut size={17} />
            Log out
          </button>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-mobile-brand">
            <Brand />
          </div>
          <div className="breadcrumb">
            My workspace <span>/</span> <strong>{title}</strong>
          </div>
          <div className="topbar-date">
            <button
              className="icon-button refresh-button"
              aria-label="Refresh journal"
              title="Refresh journal"
              onClick={() => {
                if (location.pathname === '/account') window.location.reload();
                else refresh();
              }}
            >
              <RefreshCw className="refresh-icon" key={revision} size={16} />
            </button>
            <CalendarDays size={16} />
            {formatDate(today())}
            <span className="timezone">IST</span>
            <button
              className="icon-button mobile-logout"
              aria-label="Log out of Sweety"
              onClick={() =>
                logout().catch((error) => notify(error.message, 'error'))
              }
            >
              <LogOut size={16} />
            </button>
          </div>
        </header>
        <main className="page-content">
          {demo && (
            <section className="demo-notice" aria-label="Shared demo account">
              <div>
                <strong>Demo journal · synthetic readings</strong>
                <p>
                  This shared account contains sample data. Your own account
                  starts empty.
                </p>
              </div>
              <button
                className="btn secondary small"
                disabled={leavingDemo}
                onClick={async () => {
                  setLeavingDemo(true);
                  try {
                    await logout('/register');
                  } catch (error) {
                    notify(error.message, 'error');
                    setLeavingDemo(false);
                  }
                }}
              >
                {leavingDemo ? 'Opening…' : 'Create my own journal'}
              </button>
            </section>
          )}
          <Outlet context={{ revision, openReading, refresh, notify }} />
        </main>
        <footer className="app-footer">
          <span>
            {demo
              ? 'Shared synthetic demo journal'
              : 'Your personal glucose journal'}
          </span>
          <span>For tracking. Not for diagnosis.</span>
        </footer>
      </div>
      <button
        className="mobile-add"
        aria-label="Add reading"
        onClick={() => openReading()}
      >
        <Plus />
      </button>
      {modal && (
        <Modal
          title={modal.id ? 'Edit reading' : 'Add a reading'}
          onClose={() => setModal(null)}
          busy={saving}
        >
          <ReadingForm
            reading={modal}
            onBusyChange={setSaving}
            onCancel={() => setModal(null)}
            onSaved={(message) => {
              setModal(null);
              refresh(message);
            }}
          />
        </Modal>
      )}
      {notice && (
        <Toast
          message={notice.message}
          kind={notice.kind}
          onDismiss={() => setNotice('')}
        />
      )}
    </div>
  );
}
