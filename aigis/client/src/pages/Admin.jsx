import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Glass, Badge, Empty, Skeleton, Page, Modal, Field, useFetch, useAct, fmtDate, fmtTime } from '../ui';
import { api } from '../api';

export function AdminRoutes() {
  return <Routes><Route index element={<Navigate to="overview" replace />} /><Route path="overview" element={<Overview />} /><Route path="users" element={<Users />} /><Route path="audit" element={<Audit />} /></Routes>;
}

function Overview() {
  const { data, loading } = useFetch('/admin/overview');
  return (
    <Page title="Hospital overview" sub="Admins manage people and review access. Clinical charts are opened through clinical roles, which keeps the audit trail honest.">
      {loading ? <Skeleton /> : data && <div className="grid">
        <Glass className="stat hot lift"><span>Registered patients</span><b>{data.patients}</b></Glass><Glass className="stat lift"><span>Staff accounts</span><b>{data.staff}</b></Glass>
        <Glass className="stat lift"><span>Appointments today</span><b>{data.appointmentsToday}</b></Glass><Glass className="stat lift"><span>Staff on shift</span><b>{data.onShift}</b></Glass>
        <Glass className="stat lift"><span>Emergency accesses (7 days)</span><b>{data.emergencyAccess7d}</b></Glass></div>}
    </Page>
  );
}

function Users() {
  const { data, loading, reload } = useFetch('/admin/users'); const hosp = useFetch('/admin/hospitals'); const act = useAct(); const [open, setOpen] = useState(false);
  const toggle = (u) => act(async () => { await api(`/admin/users/${u._id}`, { method: 'PATCH', body: { active: !u.active } }); reload(); }, u.active ? 'Account disabled' : 'Account enabled');
  return (
    <Page title="People" sub="Create staff accounts and manage who can sign in." actions={<button className="btn" onClick={() => setOpen(true)}>Add staff member</button>}>
      {loading ? <Skeleton /> : <Glass className="tablewrap"><table><thead><tr><th>Name</th><th>Roles</th><th>Hospital</th><th>Joined</th><th /></tr></thead><tbody>
        {data.map((u) => <tr key={u._id}><td><b>{u.name}</b><div className="mute sm">{u.email}</div></td><td><div className="chips">{u.roles.map((r) => <Badge key={r} tone={r === 'admin' ? 'rose' : r === 'patient' ? 'gray' : 'mint'}>{r}</Badge>)}</div></td><td>{u.hospital?.name || '–'}</td><td>{fmtDate(u.createdAt)}</td>
          <td><button className="btn ghost sm" onClick={() => toggle(u)}>{u.active ? 'Disable' : 'Enable'}</button></td></tr>)}</tbody></table></Glass>}
      {open && <AddUser hospitals={hosp.data || []} onClose={() => setOpen(false)} onDone={() => { setOpen(false); reload(); }} act={act} />}
    </Page>
  );
}

function AddUser({ hospitals, onClose, onDone, act }) {
  const [f, setF] = useState({ name: '', email: '', password: '', role: 'doctor', department: '', specialization: '', hospital: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => { e.preventDefault(); const ok = await act(() => api('/admin/users', { method: 'POST', body: { ...f, roles: [f.role] } }), 'Account created'); if (ok) onDone(); };
  return (
    <Modal title="Add staff member" onClose={onClose}>
      <form className="form" onSubmit={save}>
        <Field label="Full name"><input value={f.name} onChange={set('name')} required /></Field>
        <div className="form two"><Field label="Email"><input type="email" value={f.email} onChange={set('email')} required /></Field><Field label="Temporary password"><input value={f.password} onChange={set('password')} minLength={8} required /></Field>
          <Field label="Role"><select value={f.role} onChange={set('role')}>{['doctor', 'nurse', 'finance', 'er', 'admin'].map((r) => <option key={r}>{r}</option>)}</select></Field>
          <Field label="Hospital"><select value={f.hospital} onChange={set('hospital')} required><option value="">Select</option>{hospitals.map((h) => <option key={h._id} value={h._id}>{h.name}</option>)}</select></Field>
          <Field label="Department"><input value={f.department} onChange={set('department')} /></Field><Field label="Specialization"><input value={f.specialization} onChange={set('specialization')} /></Field></div>
        <button className="btn">Create account</button>
      </form>
    </Modal>
  );
}

function Audit() {
  const { data, loading } = useFetch('/admin/audit');
  return (
    <Page title="Access audit" sub="Every time staff open a patient's data, it is recorded here and shown to the patient.">
      {loading ? <Skeleton /> : data?.length ? <Glass className="tablewrap"><table><thead><tr><th>When</th><th>Who</th><th>Patient</th><th>What they saw</th><th /></tr></thead><tbody>
        {data.map((l) => <tr key={l._id}><td>{fmtDate(l.createdAt)}<div className="mute sm">{fmtTime(l.createdAt)}</div></td><td><b>{l.actorName}</b><div className="mute sm">{l.actorRole} · {l.hospital?.name}</div></td><td>{l.patient?.name}<div className="mute sm">{l.patient?.uhid}</div></td><td>{l.scope}{l.reason && <div className="mute sm">&quot;{l.reason}&quot;</div>}</td><td>{l.emergency && <Badge tone="rose">Emergency</Badge>}</td></tr>)}</tbody></table></Glass>
        : <Empty title="No access yet" hint="Entries appear as staff open charts." />}
    </Page>
  );
}
