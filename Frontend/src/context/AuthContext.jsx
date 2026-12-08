import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/catalog.js';
import { isCancel, setUnauthorizedHandler, tokenStore } from '../api/client.js';

const AuthContext = createContext(null);

/**
 * status: 'checking' (validating a stored token) | 'authenticated' | 'guest' | 'error'
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(() => (tokenStore.get() ? 'checking' : 'guest'));

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setStatus('guest');
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  // Validate a stored token on load.
  useEffect(() => {
    if (status !== 'checking') return undefined;
    const controller = new AbortController();
    authApi
      .me(controller.signal)
      .then((u) => {
        setUser(u);
        setStatus('authenticated');
      })
      .catch((err) => {
        if (isCancel(err)) return;
        if (err.response?.status === 401) {
          tokenStore.set(null);
          setStatus('guest');
        } else {
          setStatus('error'); // server unreachable — keep the token and allow retry
        }
      });
    return () => controller.abort();
  }, [status]);

  const login = useCallback(async (email, password) => {
    const { token, user: u } = await authApi.login(email, password);
    tokenStore.set(token);
    setUser(u);
    setStatus('authenticated');
    return u;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      /* token may already be invalid */
    }
    tokenStore.set(null);
    setUser(null);
    setStatus('guest');
  }, []);

  const retry = useCallback(() => setStatus('checking'), []);

  const value = useMemo(() => ({ user, status, login, logout, retry }), [user, status, login, logout, retry]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
