import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
const AuthContext = createContext(null);
const sessionChangeKey = 'sweety-session-changed';
function signalSessionChange() {
  try {
    localStorage.setItem(sessionChangeKey, `${Date.now()}-${Math.random()}`);
  } catch {
    // Cookie authentication continues to work when browser storage is blocked.
  }
}
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    authService
      .me()
      .then((data) => {
        if (active) setUser(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    const expire = () => setUser(null);
    const changed = (event) => {
      if (event.key === sessionChangeKey) window.location.reload();
    };
    window.addEventListener('session-expired', expire);
    window.addEventListener('storage', changed);
    return () => {
      active = false;
      window.removeEventListener('session-expired', expire);
      window.removeEventListener('storage', changed);
    };
  }, []);
  const authenticate = async (type, data) => {
    setUser(await authService[type](data));
    signalSessionChange();
  };
  const logout = async (destination = '/login') => {
    await authService.logout();
    signalSessionChange();
    // A fresh document clears every account-scoped page and in-memory cache.
    window.location.replace(
      destination === '/register' ? '/register' : '/login',
    );
  };
  const updateAccount = async (changes) => {
    const updated = await authService.update(changes);
    setUser(updated);
    signalSessionChange();
    return updated;
  };
  return (
    <AuthContext.Provider
      value={{ user, loading, authenticate, logout, updateAccount }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
