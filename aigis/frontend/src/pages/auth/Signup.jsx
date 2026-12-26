import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Field } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { AuthFrame } from '@/components/AuthFrame';

export function Signup() {
  const { signup } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', dob: '', gender: '', phone: '', bloodGroup: '' });
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const go = async (e) => { e.preventDefault(); setBusy(true); setErr(''); try { await signup(f); nav('/app'); } catch (x) { setErr(x.message); setBusy(false); } };
  return (
    <AuthFrame title="Create your Aigis account" sub="Your records from every hospital, in one place. Staff accounts are created by a hospital admin." foot={<>Already registered? <Link to="/login" style={{ color: 'var(--mint)' }}>Sign in</Link></>}>
      <form className="form" onSubmit={go}>
        <Field label="Full name"><input value={f.name} onChange={set('name')} required /></Field>
        <Field label="Email"><input type="email" value={f.email} onChange={set('email')} required /></Field>
        <Field label="Password (8+ characters)"><input type="password" minLength={8} value={f.password} onChange={set('password')} required /></Field>
        <div className="form two">
          <Field label="Date of birth"><input type="date" value={f.dob} onChange={set('dob')} required /></Field>
          <Field label="Gender"><select value={f.gender} onChange={set('gender')}><option value="">Select</option><option>Female</option><option>Male</option><option>Other</option></select></Field>
          <Field label="Phone"><input value={f.phone} onChange={set('phone')} /></Field>
          <Field label="Blood group"><select value={f.bloodGroup} onChange={set('bloodGroup')}><option value="">Unknown</option>{['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => <option key={b}>{b}</option>)}</select></Field>
        </div>
        {err && <div className="notice bad glass"><span>{err}</span></div>}
        <button className="btn" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
      </form>
    </AuthFrame>
  );
}
