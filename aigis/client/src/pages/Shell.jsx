import { NavLink, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth';
import { api } from '../api';
import { Logo, Glass, useFetch, useAct, fmtTime } from '../ui';
import { PatientRoutes } from './Patient';
import { DoctorRoutes } from './Doctor';
import { NurseRoutes } from './Nurse';
import { FinanceRoutes } from './Finance';
import { ERRoutes } from './ER';
import { AdminRoutes } from './Admin';

const LABEL = { patient: 'Patient', doctor: 'Doctor', nurse: 'Nurse', finance: 'Finance', er: 'Emergency', admin: 'Admin' };
const NAV = {
  patient: [['overview', 'Overview'], ['records', 'My records'], ['book', 'Appointments'], ['bills', 'Bills'], ['profile', 'Profile & privacy']],
  doctor: [['today', 'Schedule'], ['patients', 'My patients'], ['surgeries', 'Surgeries']],
  nurse: [['ward', 'Ward board']],
  finance: [['overview', 'Billing overview'], ['bills', 'Bills & claims']],
  er: [['access', 'Emergency access']],
  admin: [['overview', 'Overview'], ['users', 'People'], ['audit', 'Access audit']],
};
const ROUTES = { patient: PatientRoutes, doctor: DoctorRoutes, nurse: NurseRoutes, finance: FinanceRoutes, er: ERRoutes, admin: AdminRoutes };
const ORDER = ['admin', 'doctor', 'nurse', 'finance', 'er', 'patient'];

function ClockWidget() {
  const { data, reload } = useFetch('/staff/shift');
  const act = useAct();
  const open = data?.open;
  const tap = () => act(async () => { await api('/staff/clock', { method: 'POST', body: { action: open ? 'out' : 'in' } }); reload(); }, open ? 'Clocked out' : 'Clocked in');
  return (
    <Glass className="clock">
      <span className={`pulse ${open ? 'on' : ''}`} />
      <span className="sm">{open ? `On shift since ${fmtTime(open.clockIn)}` : 'Off shift'}</span>
      <button className={`btn sm ${open ? 'ghost' : ''}`} onClick={tap}>{open ? 'Clock out' : 'Clock in'}</button>
    </Glass>
  );
}

export default function Shell() {
  const { user, role, setRole, logout } = useAuth();
  const nav = useNavigate(); const loc = useLocation();
  const Body = ROUTES[role];
  const roles = ORDER.filter((r) => user.roles.includes(r));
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
            ? <div className="roles" role="tablist" aria-label="Act as">{roles.map((r) => <button key={r} className={r === role ? 'on' : ''} onClick={() => switchRole(r)}>{LABEL[r]}</button>)}</div>
            : <span className="badge mint">{LABEL[role]}</span>}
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
