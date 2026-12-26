import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Glass, Badge } from '@/components/ui';
import { staffService } from '@/services';

export function PatientSearch({ to }) {
  const [q, setQ] = useState(''); const [res, setRes] = useState([]);
  const run = async (v) => { setQ(v); try { setRes(v.length > 1 ? await staffService.searchPatients(v) : []); } catch { setRes([]); } };
  return (
    <div className="stack"><input placeholder="Search by name or Aigis ID (e.g. AIG-10000003)" value={q} onChange={(e) => run(e.target.value)} />
      {res.map((p) => <Link key={p.id} to={`${to}/${p.id}`}><Glass className="item lift"><div><b>{p.name}</b><div className="mute sm">{p.uhid} · {p.age} yrs</div></div><Badge tone="blue">Open chart</Badge></Glass></Link>)}</div>
  );
}
