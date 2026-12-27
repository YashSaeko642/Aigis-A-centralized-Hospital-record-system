import { useState } from 'react';
import { Glass, Badge, Skeleton, Page, Field } from '@/components/ui';
import { Modal } from '@/components/Modal';
import { useFetch } from '@/hooks/useFetch';
import { useAct } from '@/hooks/useAct';
import { fmtDate } from '@/utils/format';
import { adminService } from '@/services';

export function Users() {
  const { data, loading, reload } = useFetch(adminService.users); const hosp = useFetch(adminService.hospitals); const act = useAct(); const [open, setOpen] = useState(false);
  const toggle = (u) => act(async () => { await adminService.updateUser(u._id, { active: !u.active }); reload(); }, u.active ? 'Account disabled' : 'Account enabled');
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
  const save = async (e) => { e.preventDefault(); const ok = await act(() => adminService.createUser({ ...f, roles: [f.role] }), 'Account created'); if (ok) onDone(); };
  return (
    <Modal title="Add staff member" onClose={onClose}>
      <form className="form" onSubmit={save}>
        <Field label="Full name"><input value={f.name} onChange={set('name')} required /></Field>
        <div className="form two"><Field label="Email"><input type="email" value={f.email} onChange={set('email')} required /></Field><Field label="Temporary password"><input value={f.password} onChange={set('password')} minLength={8} required /></Field>
          <Field label="Role"><select value={f.role} onChange={set('role')}>{['doctor', 'nurse', 'reception', 'finance', 'er', 'admin'].map((r) => <option key={r}>{r}</option>)}</select></Field>
          <Field label="Hospital"><select value={f.hospital} onChange={set('hospital')} required><option value="">Select</option>{hospitals.map((h) => <option key={h._id} value={h._id}>{h.name}</option>)}</select></Field>
          <Field label="Department"><input value={f.department} onChange={set('department')} /></Field><Field label="Specialization"><input value={f.specialization} onChange={set('specialization')} /></Field></div>
        <button className="btn">Create account</button>
      </form>
    </Modal>
  );
}
