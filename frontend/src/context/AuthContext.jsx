import { createContext, useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService';

export const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem('medirescue_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [token, setToken] = useState(() => localStorage.getItem('medirescue_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('medirescue_token')));

  const clearSession = useCallback(() => {
    localStorage.removeItem('medirescue_token');
    localStorage.removeItem('medirescue_user');
    setToken(null);
    setUser(null);
  }, []);

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem('medirescue_token', nextToken);
    localStorage.setItem('medirescue_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const refreshUser = useCallback(async () => {
    const currentToken = localStorage.getItem('medirescue_token');
    if (!currentToken) {
      setLoading(false);
      return null;
    }
    try {
      const data = await authService.getMe();
      setUser(data.user);
      localStorage.setItem('medirescue_user', JSON.stringify(data.user));
      return data;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    const handleSessionExpired = () => clearSession();
    window.addEventListener('medirescue:session-expired', handleSessionExpired);
    return () => window.removeEventListener('medirescue:session-expired', handleSessionExpired);
  }, [clearSession]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key !== null && !['medirescue_token', 'medirescue_user'].includes(event.key)) return;
      const nextToken = localStorage.getItem('medirescue_token');
      setToken(nextToken);
      setUser(readStoredUser());
      if (!nextToken) setLoading(false);
      else setLoading(true);
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    if (token) {
      refreshUser();
    } else {
      setLoading(false);
    }
  }, [token, refreshUser]);

  const login = async (credentials) => {
    const result = await authService.login(credentials);
    persistSession(result.token, result.user);
    return result.user;
  };

  const register = async (payload) => {
    const result = await authService.register(payload);
    persistSession(result.token, result.user);
    return result.user;
  };

  const logout = () => {
    clearSession();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
