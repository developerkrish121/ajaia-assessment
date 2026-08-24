import { createContext, useContext, useEffect, useState } from 'react';
import { api, clearToken, getToken, setToken } from './api/client.js';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); const [loading, setLoading] = useState(true);
  useEffect(() => { const expired = () => setUser(null); window.addEventListener('ajaia:session-expired', expired); if (!getToken()) { setLoading(false); return () => window.removeEventListener('ajaia:session-expired', expired); } api.getCurrentUser().then(({ user: currentUser }) => setUser(currentUser)).catch(() => clearToken()).finally(() => setLoading(false)); return () => window.removeEventListener('ajaia:session-expired', expired); }, []);
  const login = async (email) => { const result = await api.demoLogin(email); setToken(result.token); setUser(result.user); return result.user; };
  const logout = () => { clearToken(); setUser(null); };
  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}
export function useAuth() { const context = useContext(AuthContext); if (!context) throw new Error('useAuth must be used inside AuthProvider.'); return context; }
