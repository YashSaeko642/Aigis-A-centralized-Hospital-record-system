import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from './api';

const Ctx = createContext();
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRoleState] = useState(localStorage.getItem('aigis_role'));
  const [loading, setLoading] = useState(!!localStorage.getItem('aigis_token'));

  const applyUser = useCallback((u) => {
    const saved = localStorage.getItem('aigis_role');
    const next = u.roles.includes(saved) ? saved : u.roles[0];
    localStorage.setItem('aigis_role', next);
    setRoleState(next); setUser(u);
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('aigis_token')) return;
    api('/auth/me').then((d) => applyUser(d.user)).catch(() => localStorage.removeItem('aigis_token')).finally(() => setLoading(false));
  }, [applyUser]);

  const enter = async (path, body) => {
    const d = await api(path, { method: 'POST', body });
    localStorage.setItem('aigis_token', d.token);
    localStorage.removeItem('aigis_role');
    applyUser(d.user);
    return d.user;
  };
  const setRole = (r) => { localStorage.setItem('aigis_role', r); setRoleState(r); };
  const logout = () => { localStorage.removeItem('aigis_token'); localStorage.removeItem('aigis_role'); setUser(null); setRoleState(null); };

  return <Ctx.Provider value={{ user, role, loading, setRole, logout, login: (b) => enter('/auth/login', b), signup: (b) => enter('/auth/signup', b) }}>{children}</Ctx.Provider>;
}
