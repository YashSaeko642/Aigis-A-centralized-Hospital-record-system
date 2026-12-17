import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { Logo, Glass, Field } from '../ui';

function Frame({ title, sub, children, foot }) {
  return (
    <div className="auth page-in">
      <Glass>
        <Link to="/" className="brand" style={{ padding: 0, marginBottom: 18 }}><Logo /> Aigis</Link>
        <h1 style={{ fontSize: 28 }}>{title}</h1><p className="mute" style={{ margin: '6px 0 20px' }}>{sub}</p>
        {children}<p className="mute sm" style={{ marginTop: 18 }}>{foot}</p>
      </Glass>
    </div>
  );
}

export function Login() {
  const { login } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const go = async (e) => { e.preventDefault(); setBusy(true); setErr(''); try { await login(f); nav('/app'); } catch (x) { setErr(x.message); setBusy(false); } };
  return (
    <Frame title="Welcome back" sub="Patients and hospital staff sign in here." foot={<>New patient? <Link to="/signup" style={{ color: 'var(--mint)' }}>Create an account</Link></>}>
      <form className="form" onSubmit={go}>
        <Field label="Email"><input type="email" value={f.email} onChange={set('email')} required autoFocus /></Field>
        <Field label="Password"><input type="password" value={f.password} onChange={set('password')} required /></Field>
        {err && <div className="notice bad glass"><span>{err}</span></div>}
        <button className="btn" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </Frame>
  );
}

export function Signup() {
  const { signup } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', dob: '', gender: '', phone: '', bloodGroup: '' });
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const go = async (e) => { e.preventDefault(); setBusy(true); setErr(''); try { await signup(f); nav('/app'); } catch (x) { setErr(x.message); setBusy(false); } };
  return (
    <Frame title="Create your Aigis account" sub="Your records from every hospital, in one place. Staff accounts are created by a hospital admin." foot={<>Already registered? <Link to="/login" style={{ color: 'var(--mint)' }}>Sign in</Link></>}>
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
    </Frame>
  );
}
