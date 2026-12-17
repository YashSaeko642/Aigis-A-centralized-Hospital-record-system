import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Glass, Badge, Empty, Skeleton, Err, Modal, Field, useFetch, useAct, fmtDate, inr } from '../ui';
import { api } from '../api';

const TYPE_TONE = { consultation: 'mint', lab: 'amber', imaging: 'blue', vitals: 'gray', procedure: 'rose', discharge: 'blue' };

export function RecordCard({ r, defaultOpen }) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <Glass className={`rec ${open ? 'open' : ''}`}>
      <button className="head" onClick={() => setOpen(!open)} aria-expanded={open}>
        <div><b>{r.title || r.type}</b><div className="mute sm">{fmtDate(r.date)} · {r.hospital?.name || r.hospital} · {r.department}{r.author ? ` · ${r.author.name || r.author}` : ''}</div></div>
        <div className="chips">{r.confidential && <Badge tone="rose">Confidential</Badge>}<Badge tone={TYPE_TONE[r.type] || 'gray'}>{r.type}</Badge></div>
      </button>
      <div className="body"><div><div className="inner">
        {r.diagnosis && <div className="kv"><small>Diagnosis</small>{r.diagnosis}</div>}
        {r.notes && <div className="kv"><small>Clinical notes</small>{r.notes}</div>}
        {r.nursingNotes && <div className="kv"><small>Nursing notes</small>{r.nursingNotes}</div>}
        {r.privateNotes && <div className="kv"><small>Your private notes</small>{r.privateNotes}</div>}
        {r.vitals && Object.values(r.vitals).some(Boolean) && (
          <div className="chips">{r.vitals.bp && <Badge tone="gray">BP {r.vitals.bp}</Badge>}{r.vitals.pulse && <Badge tone="gray">Pulse {r.vitals.pulse}</Badge>}{r.vitals.temp && <Badge tone="gray">{r.vitals.temp}°C</Badge>}{r.vitals.spo2 && <Badge tone="gray">SpO₂ {r.vitals.spo2}%</Badge>}{r.vitals.weight && <Badge tone="gray">{r.vitals.weight} kg</Badge>}</div>)}
        {r.prescriptions?.length > 0 && <div className="kv"><small>Prescriptions</small>{r.prescriptions.map((p, i) => <div key={i}>{p.drug} · {p.dose} · {p.duration}</div>)}</div>}
        {r.labResults?.length > 0 && <div className="kv"><small>Results</small>{r.labResults.map((l, i) => <div className="lab" key={i}><span>{l.test}</span><span>{l.value}</span><span className="mute">{l.range}</span><Badge tone={/low|high/i.test(l.flag) ? 'amber' : 'mint'}>{l.flag}</Badge></div>)}</div>}
      </div></div></div>
    </Glass>
  );
}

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
export function ChartPage({ base, role }) {
  const { id } = useParams();
  const { data, error, loading, reload } = useFetch(`/${base}/patients/${id}`);
  const act = useAct(); const [modal, setModal] = useState(false);
  if (loading) return <Skeleton rows={4} />;
  if (error) return <><Err error={error} /><Link className="btn ghost sm" style={{ marginTop: 12 }} to={`/app/${role}`}>Back</Link></>;
  return (
    <div className="page-in">
      <ChartView view={data}>
        {role === 'doctor' && <button className="btn" onClick={() => setModal('rec')}>Add record</button>}
        {role === 'nurse' && <button className="btn" onClick={() => setModal('vit')}>Record vitals</button>}
      </ChartView>
      {modal === 'rec' && <RecordForm id={id} onClose={() => setModal(false)} onDone={() => { setModal(false); reload(); }} act={act} />}
      {modal === 'vit' && <VitalsForm id={id} onClose={() => setModal(false)} onDone={() => { setModal(false); reload(); }} act={act} />}
    </div>
  );
}

function RecordForm({ id, onClose, onDone, act }) {
  const [f, setF] = useState({ type: 'consultation', title: '', diagnosis: '', notes: '', privateNotes: '', drug: '', dose: '', duration: '', confidential: false });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const save = async (e) => { e.preventDefault(); const ok = await act(() => api(`/doctor/patients/${id}/records`, { method: 'POST', body: { ...f, prescriptions: [{ drug: f.drug, dose: f.dose, duration: f.duration }] } }), 'Record saved'); if (ok) onDone(); };
  return (
    <Modal title="Add clinical record" onClose={onClose}>
      <form className="form" onSubmit={save}>
        <div className="form two"><Field label="Type"><select value={f.type} onChange={set('type')}>{['consultation', 'lab', 'imaging', 'procedure', 'discharge'].map((t) => <option key={t}>{t}</option>)}</select></Field>
          <Field label="Title"><input value={f.title} onChange={set('title')} required /></Field></div>
        <Field label="Diagnosis"><input value={f.diagnosis} onChange={set('diagnosis')} /></Field>
        <Field label="Clinical notes (shared with the patient and treating doctors)"><textarea value={f.notes} onChange={set('notes')} /></Field>
        <Field label="Private notes (only you can read these)"><textarea value={f.privateNotes} onChange={set('privateNotes')} /></Field>
        <div className="form two"><Field label="Prescription"><input value={f.drug} onChange={set('drug')} placeholder="Drug" /></Field><Field label="Dose"><input value={f.dose} onChange={set('dose')} /></Field></div>
        <Field label="Duration"><input value={f.duration} onChange={set('duration')} /></Field>
        <label className="row sm"><input type="checkbox" className="switch" checked={f.confidential} onChange={set('confidential')} /> Confidential: hidden from other staff and emergency access</label>
        <button className="btn">Save record</button>
      </form>
    </Modal>
  );
}

function VitalsForm({ id, onClose, onDone, act }) {
  const [f, setF] = useState({ bp: '', pulse: '', temp: '', spo2: '', weight: '', note: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => { e.preventDefault(); const ok = await act(() => api(`/nurse/patients/${id}/vitals`, { method: 'POST', body: f }), 'Vitals recorded'); if (ok) onDone(); };
  return (
    <Modal title="Record vitals" onClose={onClose}>
      <form className="form" onSubmit={save}>
        <div className="form two"><Field label="Blood pressure"><input value={f.bp} onChange={set('bp')} placeholder="120/80" /></Field><Field label="Pulse (bpm)"><input type="number" value={f.pulse} onChange={set('pulse')} /></Field>
          <Field label="Temperature (°C)"><input type="number" step="0.1" value={f.temp} onChange={set('temp')} /></Field><Field label="SpO₂ (%)"><input type="number" value={f.spo2} onChange={set('spo2')} /></Field></div>
        <Field label="Weight (kg)"><input type="number" value={f.weight} onChange={set('weight')} /></Field>
        <Field label="Nursing note"><textarea value={f.note} onChange={set('note')} /></Field>
        <button className="btn">Save vitals</button>
      </form>
    </Modal>
  );
}

// Name / Aigis ID search used by doctor, nurse and finance
export function PatientSearch({ to }) {
  const [q, setQ] = useState(''); const [res, setRes] = useState([]);
  const run = async (v) => { setQ(v); try { setRes(v.length > 1 ? await api(`/staff/patients/search?q=${encodeURIComponent(v)}`) : []); } catch { setRes([]); } };
  return (
    <div className="stack"><input placeholder="Search by name or Aigis ID (e.g. AIG-10000003)" value={q} onChange={(e) => run(e.target.value)} />
      {res.map((p) => <Link key={p.id} to={`${to}/${p.id}`}><Glass className="item lift"><div><b>{p.name}</b><div className="mute sm">{p.uhid} · {p.age} yrs</div></div><Badge tone="blue">Open chart</Badge></Glass></Link>)}</div>
  );
}
