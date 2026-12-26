import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '@/services';
import { UNAUTHORIZED_EVENT } from '@/services/http';
import { session } from '@/utils/session';

const Ctx = createContext();
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRoleState] = useState(session.role);
  const [loading, setLoading] = useState(!!session.token);

  const applyUser = useCallback((u) => {
    const next = u.roles.includes(session.role) ? session.role : u.roles[0];
    session.setRole(next); setRoleState(next); setUser(u);
  }, []);

  const logout = useCallback(() => { session.clear(); setUser(null); setRoleState(null); }, []);

  useEffect(() => {
    if (!session.token) return;
    authService.me().then((d) => applyUser(d.user)).catch(() => session.clear()).finally(() => setLoading(false));
  }, [applyUser]);

  // Any 401 from the API (expired or revoked token) signs the user out cleanly.
  useEffect(() => { window.addEventListener(UNAUTHORIZED_EVENT, logout); return () => window.removeEventListener(UNAUTHORIZED_EVENT, logout); }, [logout]);

  const enter = async (call, body) => {
    const d = await call(body);
    session.setToken(d.token); session.clearRole();
    applyUser(d.user);
    return d.user;
  };
  const setRole = (r) => { session.setRole(r); setRoleState(r); };

  return (
    <Ctx.Provider value={{ user, role, loading, setRole, logout, login: (b) => enter(authService.login, b), signup: (b) => enter(authService.signup, b) }}>
      {children}
    </Ctx.Provider>
  );
}
