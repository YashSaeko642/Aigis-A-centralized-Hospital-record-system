import { NavLink, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Glass } from '@/components/ui';
import { Logo } from '@/components/Logo';
import { ClockWidget } from '@/components/layout/ClockWidget';
import { ROLE_LABEL, ROLE_ORDER, NAV } from '@/config/roles';
import { ROLE_ROUTES } from '@/routes/roleRoutes';

export function Shell() {
  const { user, role, setRole, logout } = useAuth();
  const nav = useNavigate(); const loc = useLocation();
  const Body = ROLE_ROUTES[role];
  const roles = ROLE_ORDER.filter((r) => user.roles.includes(r));
  const switchRole = (r) => { setRole(r); nav(`/app/${r}`); };

  return (
    <div className="shell">
      <aside className="side">
        <div className="brand"><Logo /> Aigis</div>
        <nav className="nav">{NAV[role].map(([to, label]) => <NavLink key={to} to={`/app/${role}/${to}`}>{label}</NavLink>)}</nav>
        <div className="grow" />
        <Glass className="pad sm">
          <b>{user.name}</b>
          <div className="mute">{user.hospital?.name || user.uhid}</div>
          <button className="btn ghost sm" style={{ marginTop: 10, width: '100%' }} onClick={() => { logout(); nav('/'); }}>Sign out</button>
        </Glass>
      </aside>
      <main className="main">
        <div className="top">
          {roles.length > 1
            ? <div className="roles" role="tablist" aria-label="Act as">{roles.map((r) => <button key={r} className={r === role ? 'on' : ''} onClick={() => switchRole(r)}>{ROLE_LABEL[r]}</button>)}</div>
            : <span className="badge mint">{ROLE_LABEL[role]}</span>}
          {role !== 'patient' && <ClockWidget key={role} />}
        </div>
        <Routes>
          <Route path={`${role}/*`} element={<div key={loc.pathname.split('/')[3]}><Body /></div>} />
          <Route path="*" element={<Navigate to={`/app/${role}`} replace />} />
        </Routes>
      </main>
    </div>
  );
}
