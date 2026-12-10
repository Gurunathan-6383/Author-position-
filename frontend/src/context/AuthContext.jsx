import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { ADMIN_KEY, TOKEN_KEY } from '../lib/api';

const AuthContext = createContext(null);

function readStoredAdmin() {
  try {
    return JSON.parse(localStorage.getItem(ADMIN_KEY) || 'null');
  } catch (error) {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [admin, setAdmin] = useState(readStoredAdmin);
  const [checking, setChecking] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  useEffect(() => {
    if (!token) {
      setChecking(false);
      return undefined;
    }

    let active = true;
    setChecking(true);
    api
      .get('/admin/auth/me')
      .then((response) => {
        if (!active) return;
        setAdmin(response.data.data);
        localStorage.setItem(ADMIN_KEY, JSON.stringify(response.data.data));
      })
      .catch((error) => {
        if (!active) return;
        // Only a rejected token should end the session. Temporary API/database
        // outages must not sign the administrator out of a valid session.
        if (error?.response?.status === 401) {
          setAdmin(null);
          setToken(null);
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(ADMIN_KEY);
        }
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const login = useCallback(async (email, password) => {
    const response = await api.post('/admin/auth/login', { email, password });
    const payload = response.data.data;
    localStorage.setItem(TOKEN_KEY, payload.token);
    localStorage.setItem(ADMIN_KEY, JSON.stringify(payload.admin));
    setToken(payload.token);
    setAdmin(payload.admin);
    return payload.admin;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ADMIN_KEY);
    setToken(null);
    setAdmin(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      admin,
      checking,
      isAuthenticated: Boolean(token && admin),
      login,
      logout,
    }),
    [token, admin, checking, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
