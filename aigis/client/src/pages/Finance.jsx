import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { Glass, Badge, Empty, Skeleton, Err, Page, useFetch, useAct, fmtDate, inr } from '../ui';
import { ChartPage, PatientSearch } from './Chart';
import { api } from '../api';

export function FinanceRoutes() {
  return (
    <Routes><Route index element={<Navigate to="overview" replace />} /><Route path="overview" element={<Overview />} /><Route path="bills" element={<Bills />} /><Route path="patient/:id" element={<ChartPage base="finance" role="finance" />} /></Routes>
  );
}

function Overview() {
  const { data, loading, error } = useFetch('/finance/overview');
  return (
    <Page title="Billing overview" sub="Financial view for your hospital. Clinical details are never shown here.">
      <Err error={error} />
      {loading ? <Skeleton rows={3} /> : data && (<div className="stack">
        <div className="grid"><Glass className="stat lift"><span>Billed</span><b>{inr(data.billed)}</b></Glass><Glass className="stat hot lift"><span>Collected</span><b>{inr(data.collected)}</b></Glass>
          <Glass className="stat lift"><span>Outstanding</span><b>{inr(data.outstanding)}</b></Glass><Glass className="stat lift"><span>Claims awaiting insurer</span><b>{data.pendingClaims}</b></Glass></div>
        <h2>Latest bills</h2><Glass className="tablewrap"><table><tbody>{data.recent.map((b) => <tr key={b._id}><td><Link to={`../patient/${b.patient._id}`}><b>{b.patient.name}</b></Link><div className="mute sm">{b.patient.uhid}</div></td><td className="mono">{inr(b.total)}</td><td><Badge tone={b.status === 'paid' ? 'mint' : 'amber'}>{b.status}</Badge></td><td><Badge tone="blue">{b.claim}</Badge></td></tr>)}</tbody></table></Glass>
      </div>)}
    </Page>
  );
}

function Bills() {
  const { data, loading, reload } = useFetch('/finance/bills'); const act = useAct();
  const patch = (id, body) => act(async () => { await api(`/finance/bills/${id}`, { method: 'PATCH', body }); reload(); }, 'Bill updated');
  return (
    <Page title="Bills & claims" sub="Mark payments and update insurance claims.">
      <div style={{ marginBottom: 18 }}><PatientSearch to="../patient" /></div>
      {loading ? <Skeleton /> : data?.length ? <Glass className="tablewrap"><table><thead><tr><th>Patient</th><th>Date</th><th>Items</th><th>Total</th><th>Payment</th><th>Insurance claim</th></tr></thead><tbody>
        {data.map((b) => <tr key={b._id}><td><b>{b.patient.name}</b><div className="mute sm">{b.patient.uhid}</div></td><td>{fmtDate(b.createdAt)}</td><td>{b.items.map((i) => i.desc).join(', ')}</td><td className="mono">{inr(b.total)}</td>
          <td><select value={b.status} onChange={(e) => patch(b._id, { status: e.target.value })}><option>unpaid</option><option>paid</option></select></td>
          <td><select value={b.claim} onChange={(e) => patch(b._id, { claim: e.target.value })}>{['none', 'submitted', 'approved', 'rejected'].map((c) => <option key={c}>{c}</option>)}</select></td></tr>)}</tbody></table></Glass> : <Empty title="No bills yet" hint="Bills are created when a doctor completes a visit." />}
    </Page>
  );
}
