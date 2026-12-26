export const Glass = ({ className = '', children, ...p }) => <div className={`glass ${className}`} {...p}>{children}</div>;
export const Badge = ({ tone = 'mint', children }) => <span className={`badge ${tone}`}>{children}</span>;
export const Empty = ({ title, hint }) => <div className="empty"><b>{title}</b><span>{hint}</span></div>;
export const Skeleton = ({ rows = 3 }) => <div className="stack">{Array.from({ length: rows }, (_, i) => <div key={i} className="skel" />)}</div>;
export const Field = ({ label, children }) => <label className="field"><span>{label}</span>{children}</label>;

export const Page = ({ title, sub, actions, children }) => (
  <div className="page-in">
    <header className="phead"><div><h1>{title}</h1>{sub && <p>{sub}</p>}</div><div className="row">{actions}</div></header>
    {children}
  </div>
);

export const Err = ({ error }) => error ? (
  <Glass className="notice bad"><b>{error.status === 403 ? 'Access limited' : 'Could not load'}</b><span>{error.message}</span></Glass>
) : null;
