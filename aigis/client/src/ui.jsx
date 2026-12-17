import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from './api';

export const fmtDate = (d, o) => new Date(d).toLocaleDateString('en-IN', o || { day: 'numeric', month: 'short', year: 'numeric' });
export const fmtTime = (d) => new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
export const dayLabel = (s) => { const d = new Date(s + 'T00:00'); const t = new Date(); t.setHours(0, 0, 0, 0); const diff = Math.round((d - t) / 864e5);
  return diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : fmtDate(d, { weekday: 'short', day: 'numeric', month: 'short' }); };

export const Logo = ({ size = 28 }) => (
  <svg width={size} height={size * 1.03} viewBox="0 0 120 124" aria-hidden>
    <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7dffe0" /><stop offset="1" stopColor="#6a8dff" /></linearGradient></defs>
    <path d="M60 6 108 24v38c0 28-20 46-48 56C32 108 12 90 12 62V24z" fill="none" stroke="url(#lg)" strokeWidth="7" strokeLinejoin="round" />
    <path d="M60 38v40M40 58h40" stroke="url(#lg)" strokeWidth="9" strokeLinecap="round" />
  </svg>
);

export const Glass = ({ className = '', children, ...p }) => <div className={`glass ${className}`} {...p}>{children}</div>;
export const Badge = ({ tone = 'mint', children }) => <span className={`badge ${tone}`}>{children}</span>;
export const Empty = ({ title, hint }) => <div className="empty"><b>{title}</b><span>{hint}</span></div>;
export const Skeleton = ({ rows = 3 }) => <div className="stack">{Array.from({ length: rows }, (_, i) => <div key={i} className="skel" />)}</div>;
export const Page = ({ title, sub, actions, children }) => (
  <div className="page-in"><header className="phead"><div><h1>{title}</h1>{sub && <p>{sub}</p>}</div><div className="row">{actions}</div></header>{children}</div>
);
export const Field = ({ label, children }) => <label className="field"><span>{label}</span>{children}</label>;

export function Modal({ title, onClose, children }) {
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  return (
    <div className="scrim" onMouseDown={onClose}>
      <div className="glass modal" role="dialog" aria-label={title} onMouseDown={(e) => e.stopPropagation()}>
        <div className="row between"><h2>{title}</h2><button className="btn ghost sm" onClick={onClose} aria-label="Close">Close</button></div>
        {children}
      </div>
    </div>
  );
}

export function useFetch(path, deps = []) {
  const [state, set] = useState({ data: null, error: null, loading: true });
  const load = useCallback(() => {
    set((s) => ({ ...s, loading: true }));
    api(path).then((data) => set({ data, error: null, loading: false })).catch((e) => set({ data: null, error: e, loading: false }));
  }, [path]);
  useEffect(load, [load, ...deps]); // eslint-disable-line
  return { ...state, reload: load };
}

const T = createContext();
export const useToast = () => useContext(T);
export function ToastProvider({ children }) {
  const [list, setList] = useState([]);
  const push = useCallback((msg, tone = 'ok') => {
    const id = Math.random(); setList((l) => [...l, { id, msg, tone }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 3600);
  }, []);
  return <T.Provider value={push}>{children}<div className="toasts" aria-live="polite">{list.map((t) => <div key={t.id} className={`toast ${t.tone}`}>{t.msg}</div>)}</div></T.Provider>;
}

// Wraps an API action with toast feedback
export const useAct = () => { const toast = useToast(); return async (fn, ok) => { try { const r = await fn(); if (ok) toast(ok); return r; } catch (e) { toast(e.message, 'bad'); } }; };

export const Err = ({ error }) => error ? <Glass className="notice bad"><b>{error.status === 403 ? 'Access limited' : 'Could not load'}</b><span>{error.message}</span></Glass> : null;
