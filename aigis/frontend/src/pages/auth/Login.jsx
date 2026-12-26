import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Field } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { AuthFrame } from '@/components/AuthFrame';

export function Login() {
  const { login } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const go = async (e) => { e.preventDefault(); setBusy(true); setErr(''); try { await login(f); nav('/app'); } catch (x) { setErr(x.message); setBusy(false); } };
  return (
    <AuthFrame title="Welcome back" sub="Patients and hospital staff sign in here." foot={<>New patient? <Link to="/signup" style={{ color: 'var(--mint)' }}>Create an account</Link></>}>
      <form className="form" onSubmit={go}>
        <Field label="Email"><input type="email" value={f.email} onChange={set('email')} required autoFocus /></Field>
        <Field label="Password"><input type="password" value={f.password} onChange={set('password')} required /></Field>
        {err && <div className="notice bad glass"><span>{err}</span></div>}
        <button className="btn" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </AuthFrame>
  );
}
