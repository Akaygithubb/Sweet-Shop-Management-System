import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(() => {
    const t = localStorage.getItem('token');
    if (!t) return null;
    try {
      const payloadStr = t.split('.')[1];
      const payloadJson = JSON.parse(atob(payloadStr.replace(/-/g, '+').replace(/_/g, '/')));
      return payloadJson;
    } catch (e) {
      return null;
    }
  });

  useEffect(() => {
    // keep in sync with storage events (other tabs)
    const onStorage = (e) => {
      if (e.key === 'token') setToken(e.newValue);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const login = useCallback((newToken) => {
    if (newToken) {
      localStorage.setItem('token', newToken);
      setToken(newToken);
      // parse user payload from JWT
      try {
        const payloadStr = newToken.split('.')[1];
        const payloadJson = JSON.parse(atob(payloadStr.replace(/-/g, '+').replace(/_/g, '/')));
        setUser(payloadJson);
      } catch (e) {
        setUser(null);
      }
      try { window.dispatchEvent(new CustomEvent('auth:changed')); } catch (e) {}
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    try { window.dispatchEvent(new CustomEvent('auth:expired')); } catch (e) {}
  }, []);

  const value = {
    token,
    isAuthenticated: Boolean(token),
    user,
    isAdmin: (user) => {
      if (!user) return false;
      const role = user?.role;
      let normalized = '';
      if (Array.isArray(role)) normalized = String(role[0] || '').trim().toUpperCase();
      else normalized = String(role || '').trim().toUpperCase();
      return normalized === 'ADMIN';
    },
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export default AuthContext;
