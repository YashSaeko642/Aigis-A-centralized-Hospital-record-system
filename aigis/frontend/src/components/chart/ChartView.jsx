import { Glass, Badge, Empty } from '@/components/ui';
import { fmtDate, inr } from '@/utils/format';
import { RecordCard } from '@/components/chart/RecordCard';

const Tags = ({ items, empty = 'None recorded' }) => items?.length ? <div className="chips">{items.map((x) => <Badge key={x} tone="amber">{x}</Badge>)}</div> : <span className="mute sm">{empty}</span>;

export function ChartView({ view, children }) {
  const { patient: p, critical: c, records, insurance, bills, scope, hidden } = view;
  return (
    <div className="stack">
      <Glass className="chart-head">
        <div className="row"><div className="avatar">{p.name[0]}</div>
          <div><h2>{p.name}</h2><div className="mute sm">{p.uhid}{p.age != null && ` · ${p.age} yrs`}{p.gender && ` · ${p.gender}`}{p.bloodGroup && ` · ${p.bloodGroup}`}</div></div></div>
        <div className="row">{children}</div>
      </Glass>
      <div className="chips"><span className="mute sm" style={{ alignSelf: 'center' }}>Your access to this chart:</span>{scope.map((s) => <span key={s} className="scope">{s}</span>)}</div>
      {c && (
        <div className="grid">
          <Glass className="pad crit"><h3>Allergies</h3><div style={{ marginTop: 8 }}><Tags items={c.allergies} /></div></Glass>
          {c.conditions && <Glass className="pad"><h3>Conditions</h3><div style={{ marginTop: 8 }}><Tags items={c.conditions} /></div></Glass>}
          <Glass className="pad"><h3>Medications</h3><div style={{ marginTop: 8 }}><Tags items={c.medications} /></div></Glass>
          {c.emergencyContact && <Glass className="pad"><h3>Emergency contact</h3><p className="mute sm" style={{ marginTop: 8 }}>{c.emergencyContact.name ? `${c.emergencyContact.name} (${c.emergencyContact.relation}) · ${c.emergencyContact.phone}` : 'Not provided'}</p></Glass>}
        </div>)}
      {insurance !== undefined && (
        <Glass className="pad"><h3>Insurance</h3>
          {insurance?.policyNo ? <p style={{ marginTop: 8 }}>{insurance.provider} · {insurance.policyNo} · valid till {insurance.validTill} · cover {inr(insurance.coverage)}</p> : <p className="mute" style={{ marginTop: 8 }}>No insurance on file. Self-pay.</p>}</Glass>)}
      {bills && <Glass className="tablewrap"><table><thead><tr><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th>Claim</th></tr></thead><tbody>
        {bills.map((b) => <tr key={b._id}><td>{fmtDate(b.createdAt)}</td><td>{b.items.map((i) => i.desc).join(', ')}</td><td className="mono">{inr(b.total)}</td><td><Badge tone={b.status === 'paid' ? 'mint' : 'amber'}>{b.status}</Badge></td><td><Badge tone="blue">{b.claim}</Badge></td></tr>)}
        {!bills.length && <tr><td colSpan="5" className="mute">No bills at this hospital.</td></tr>}</tbody></table></Glass>}
      {records && (<>
        {hidden > 0 && <Glass className="notice warn"><b>{hidden} record{hidden > 1 ? 's' : ''} not shown to you</b><span>Hidden by the patient&apos;s privacy settings, by confidentiality, or because they belong to another hospital.</span></Glass>}
        {records.length ? <div className="tl">{records.map((r, i) => <RecordCard key={r.id} r={r} defaultOpen={i === 0} />)}</div> : <Empty title="No visible records" hint="Nothing in this patient's history is open to your role." />}
      </>)}
    </div>
  );
}

// Shared by doctor / nurse / finance. `base` is the role segment of the API.
