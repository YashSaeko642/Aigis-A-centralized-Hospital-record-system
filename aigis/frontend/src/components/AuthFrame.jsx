import { Link } from 'react-router-dom';
import { Glass } from '@/components/ui';
import { Logo } from '@/components/Logo';

export function AuthFrame({ title, sub, children, foot }) {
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
