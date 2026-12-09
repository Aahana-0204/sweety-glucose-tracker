import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import Readings from './pages/Readings';
import Reports from './pages/Reports';
import Account from './pages/Account';
import NotFound from './pages/NotFound';
function Protected() {
  const { user, loading } = useAuth();
  if (loading)
    return <div className="loading-state">Opening your journal…</div>;
  return user ? <Layout /> : <Navigate to="/login" replace />;
}
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage />} />
      <Route path="/register" element={<AuthPage register />} />
      <Route element={<Protected />}>
        <Route index element={<Dashboard />} />
        <Route path="/readings" element={<Readings />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/account" element={<Account />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
