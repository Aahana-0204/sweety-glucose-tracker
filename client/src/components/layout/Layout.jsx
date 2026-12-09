import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  List,
  ChartNoAxesCombined,
  LogOut,
  ShieldCheck,
  Plus,
  CalendarDays,
} from 'lucide-react';
import Brand from '../common/Brand';
import Modal from '../common/Modal';
import ReadingForm from '../readings/ReadingForm';
import { useAuth } from '../../context/AuthContext';
import { formatDate, today } from '../../utils/dates';
export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [modal, setModal] = useState(null);
  const [revision, setRevision] = useState(0);
  const [notice, setNotice] = useState('');
  const openReading = (reading = {}) => setModal(reading);
  const refresh = (message) => {
    setRevision((value) => value + 1);
    setNotice(message);
  };
  const title =
    location.pathname === '/readings'
      ? 'Readings'
      : location.pathname === '/reports'
        ? 'Reports'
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
            <strong>Just for you.</strong>
            <p>A private place for your readings and daily progress.</p>
          </div>
          <div className="profile">
            <div className="avatar">{user.name[0].toUpperCase()}</div>
            <div className="profile-name">
              <strong>{user.name}</strong>
              <span>Personal account</span>
            </div>
          </div>
          <button
            className="logout"
            onClick={() => logout().catch((error) => setNotice(error.message))}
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
            <CalendarDays size={16} />
            {formatDate(today())}
            <span className="timezone">IST</span>
            <button
              className="icon-button mobile-logout"
              aria-label="Log out of Sweety"
              onClick={() =>
                logout().catch((error) => setNotice(error.message))
              }
            >
              <LogOut size={16} />
            </button>
          </div>
        </header>
        <main className="page-content">
          {notice && (
            <div className="alert notice" role="status">
              {notice}
              <button
                aria-label="Dismiss notification"
                onClick={() => setNotice('')}
              >
                ×
              </button>
            </div>
          )}
          <Outlet context={{ revision, openReading, refresh }} />
        </main>
        <footer className="app-footer">
          <span>
            <span className="status-dot" /> Your personal glucose journal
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
        >
          <ReadingForm
            reading={modal}
            onCancel={() => setModal(null)}
            onSaved={(message) => {
              setModal(null);
              refresh(message);
            }}
          />
        </Modal>
      )}
    </div>
  );
}
