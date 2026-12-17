import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { Glass, Badge, Empty, Skeleton, Err, Page, Field, useFetch, useAct, fmtDate, fmtTime, dayLabel, inr } from '../ui';
import { RecordCard } from './Chart';
import { api } from '../api';

export function PatientRoutes() {
  return (
    <Routes>
      <Route index element={<Navigate to="overview" replace />} />
      <Route path="overview" element={<Overview />} /><Route path="records" element={<Records />} />
      <Route path="book" element={<Book />} /><Route path="bills" element={<Bills />} /><Route path="profile" element={<Profile />} />
    </Routes>
  );
}

function Overview() {
  const { data, loading, error } = useFetch('/patient/overview');
  return (
    <Page title="Your health, in one place" sub="Everything from every Aigis hospital shows up here.">
      <Err error={error} />{loading ? <Skeleton rows={3} /> : data && (<div className="stack">
        <div className="grid">
          <Glass className="stat lift hot"><span>Records across hospitals</span><b>{data.records}</b></Glass>
          <Glass className="stat lift"><span>Upcoming appointments</span><b>{data.upcoming.length}</b></Glass>
          <Glass className="stat lift"><span>Outstanding bills</span><b>{inr(data.outstanding)}</b></Glass>
          <Link to="../profile"><Glass className="stat lift"><span>Times staff opened your chart</span><b>{data.access}</b></Glass></Link>
        </div>
        <h2>Next up</h2>
        {data.upcoming.length ? data.upcoming.map((a) => (
          <Glass key={a._id} className="item lift"><div className="when">{dayLabel(a.date)}<small>{a.slot}</small></div>
            <div style={{ flex: 1 }}><b>{a.doctor.name}</b><div className="mute sm">{a.department} · {a.hospital.name}</div></div><Badge>{a.status}</Badge></Glass>))
          : <Empty title="Nothing scheduled" hint="Book a visit from the Appointments page." />}
      </div>)}
    </Page>
  );
}

function Records() {
  const { data, loading, error } = useFetch('/patient/records');
  const [type, setType] = useState('all');
  const list = (data || []).filter((r) => type === 'all' || r.type === type);
  return (
    <Page title="My records" sub="Visits, labs and prescriptions from every hospital. Private doctor notes never appear here.">
      <div className="row" style={{ marginBottom: 16 }}>{['all', 'consultation', 'lab', 'imaging', 'vitals', 'procedure'].map((t) => <button key={t} className={`btn sm ${type === t ? '' : 'ghost'}`} onClick={() => setType(t)}>{t}</button>)}</div>
      <Err error={error} />{loading ? <Skeleton rows={4} /> : list.length ? <div className="tl">{list.map((r) => <RecordCard key={r._id} r={{ ...r, id: r._id }} />)}</div> : <Empty title="No records here" hint="Records appear after a visit." />}
    </Page>
  );
}

function Book() {
  const act = useAct();
  const docs = useFetch('/directory/doctors'); const mine = useFetch('/patient/appointments');
  const [dept, setDept] = useState('All'); const [doc, setDoc] = useState(null); const [date, setDate] = useState(null);
  const [slots, setSlots] = useState([]); const [slot, setSlot] = useState(null); const [reason, setReason] = useState('');
  const days = Array.from({ length: 10 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d; });
  const key = (d) => d.toLocaleDateString('sv');
  useEffect(() => { setSlot(null); if (doc && date) api(`/directory/slots?doctor=${doc._id}&date=${date}`).then(setSlots).catch(() => setSlots([])); }, [doc, date]);
  const depts = ['All', ...new Set((docs.data || []).map((d) => d.department))];
  const book = async () => { const ok = await act(() => api('/patient/appointments', { method: 'POST', body: { doctorId: doc._id, date, slot, reason } }), 'Appointment booked'); if (ok) { setSlot(null); setReason(''); mine.reload(); api(`/directory/slots?doctor=${doc._id}&date=${date}`).then(setSlots); } };
  const cancel = (id) => act(async () => { await api(`/patient/appointments/${id}/cancel`, { method: 'PATCH' }); mine.reload(); }, 'Appointment cancelled');

  return (
    <Page title="Appointments" sub="Choose a doctor at any Aigis hospital, then pick a time.">
      <div className="grid two">
        <div className="stack">
          <div className="row">{depts.map((d) => <button key={d} className={`btn sm ${dept === d ? '' : 'ghost'}`} onClick={() => setDept(d)}>{d}</button>)}</div>
          {docs.loading ? <Skeleton /> : (docs.data || []).filter((d) => dept === 'All' || d.department === dept).map((d) => (
            <Glass key={d._id} className={`doc lift ${doc?._id === d._id ? 'on' : ''}`} onClick={() => { setDoc(d); setDate(null); setSlots([]); }}>
              <b>{d.name}</b><span className="mute sm">{d.specialization} · {d.department}</span><span className="mute sm">{d.hospital?.name} · {inr(d.fee)}</span></Glass>))}
        </div>
        <Glass className="pad stack" style={{ alignContent: 'start' }}>
          {!doc ? <Empty title="Pick a doctor first" hint="Times appear here once you choose." /> : (<>
            <h3>{doc.name}</h3>
            <div className="dates">{days.map((d) => <button key={key(d)} className={`date ${date === key(d) ? 'on' : ''}`} onClick={() => setDate(key(d))}><small>{d.toLocaleDateString('en-IN', { weekday: 'short' })}</small><b>{d.getDate()}</b><small>{d.toLocaleDateString('en-IN', { month: 'short' })}</small></button>)}</div>
            {date && (slots.length ? <div className="slots">{slots.map((s) => <button key={s} className={`slot ${slot === s ? 'on' : ''}`} onClick={() => setSlot(s)}>{s}</button>)}</div> : <p className="mute sm">No free times on this day.</p>)}
            {slot && <><Field label="Reason for visit"><input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Short description" /></Field><button className="btn" onClick={book}>Book {dayLabel(date)} at {slot}</button></>}
          </>)}
        </Glass>
      </div>
      <h2 style={{ margin: '30px 0 12px' }}>Your appointments</h2>
      {mine.data?.length ? <div className="list">{mine.data.map((a) => (
        <Glass key={a._id} className="item"><div className="when">{dayLabel(a.date)}<small>{a.slot}</small></div><div style={{ flex: 1 }}><b>{a.doctor.name}</b><div className="mute sm">{a.department} · {a.hospital.name}</div></div>
          <Badge tone={a.status === 'cancelled' ? 'rose' : a.status === 'completed' ? 'gray' : 'mint'}>{a.status}</Badge>
          {a.status === 'booked' && a.date >= key(new Date()) && <button className="btn ghost sm" onClick={() => cancel(a._id)}>Cancel</button>}</Glass>))}</div> : <Empty title="No appointments yet" hint="Your bookings will be listed here." />}
    </Page>
  );
}

function Bills() {
  const { data, loading } = useFetch('/patient/bills');
  return (
    <Page title="Bills" sub="Charges from every hospital, with insurance claim status.">
      {loading ? <Skeleton /> : data?.length ? <Glass className="tablewrap"><table><thead><tr><th>Date</th><th>Hospital</th><th>Items</th><th>Total</th><th>Status</th><th>Claim</th></tr></thead><tbody>
        {data.map((b) => <tr key={b._id}><td>{fmtDate(b.createdAt)}</td><td>{b.hospital?.name}</td><td>{b.items.map((i) => i.desc).join(', ')}</td><td className="mono">{inr(b.total)}</td><td><Badge tone={b.status === 'paid' ? 'mint' : 'amber'}>{b.status}</Badge></td><td><Badge tone="blue">{b.claim}</Badge></td></tr>)}</tbody></table></Glass>
        : <Empty title="No bills" hint="Bills appear after a completed visit." />}
    </Page>
  );
}

function Profile() {
  const act = useAct(); const { data, loading, reload } = useFetch('/patient/profile'); const log = useFetch('/patient/access-log');
  const [f, setF] = useState(null);
  useEffect(() => { if (data) { const p = data.profile || {}; setF({ name: data.name, dob: p.dob?.slice(0, 10) || '', gender: p.gender || '', bloodGroup: p.bloodGroup || '', phone: p.phone || '', address: p.address || '', allergies: (p.allergies || []).join(', '), conditions: (p.conditions || []).join(', '), medications: (p.medications || []).join(', '), ec: p.emergencyContact || {}, ins: p.insurance || {} }); } }, [data]);
  if (loading || !f) return <Skeleton rows={4} />;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const sub = (g, k) => (e) => setF({ ...f, [g]: { ...f[g], [k]: e.target.value } });
  const save = (e) => { e.preventDefault(); act(() => api('/patient/profile', { method: 'PUT', body: { ...f, emergencyContact: f.ec, insurance: f.ins } }), 'Profile saved'); };
  const share = (v) => act(async () => { await api('/patient/privacy', { method: 'PUT', body: { shareAcrossHospitals: v } }); reload(); }, 'Privacy updated');
  return (
    <Page title="Profile & privacy" sub={`Aigis ID ${data.uhid}`}>
      <div className="grid two">
        <Glass className="pad"><form className="form" onSubmit={save}>
          <h2>About you</h2>
          <div className="form two"><Field label="Full name"><input value={f.name} onChange={set('name')} /></Field><Field label="Date of birth"><input type="date" value={f.dob} onChange={set('dob')} /></Field>
            <Field label="Gender"><input value={f.gender} onChange={set('gender')} /></Field><Field label="Blood group"><input value={f.bloodGroup} onChange={set('bloodGroup')} /></Field>
            <Field label="Phone"><input value={f.phone} onChange={set('phone')} /></Field><Field label="Address"><input value={f.address} onChange={set('address')} /></Field></div>
          <Field label="Allergies (comma separated)"><input value={f.allergies} onChange={set('allergies')} /></Field>
          <Field label="Conditions"><input value={f.conditions} onChange={set('conditions')} /></Field>
          <Field label="Current medications"><input value={f.medications} onChange={set('medications')} /></Field>
          <h3>Emergency contact</h3>
          <div className="form two"><Field label="Name"><input value={f.ec.name || ''} onChange={sub('ec', 'name')} /></Field><Field label="Phone"><input value={f.ec.phone || ''} onChange={sub('ec', 'phone')} /></Field></div>
          <h3>Insurance</h3>
          <div className="form two"><Field label="Provider"><input value={f.ins.provider || ''} onChange={sub('ins', 'provider')} /></Field><Field label="Policy number"><input value={f.ins.policyNo || ''} onChange={sub('ins', 'policyNo')} /></Field></div>
          <button className="btn">Save changes</button>
        </form></Glass>
        <div className="stack" style={{ alignContent: 'start' }}>
          <Glass className="pad stack"><h2>Sharing</h2>
            <label className="row between"><span>Let doctors at other hospitals see my history<div className="mute sm">When off, a doctor only sees records from their own hospital. Emergency access still works.</div></span>
              <input type="checkbox" className="switch" checked={data.privacy.shareAcrossHospitals} onChange={(e) => share(e.target.checked)} /></label></Glass>
          <Glass className="pad stack"><h2>Who opened your chart</h2>
            {log.data?.length ? log.data.map((l) => <div key={l._id} className="row between sm"><span><b>{l.actorName}</b> <span className="mute">({l.actorRole}, {l.hospital?.name})</span><div className="mute">{l.scope}{l.reason ? `: "${l.reason}"` : ''}</div></span><span className="row">{l.emergency && <Badge tone="rose">Emergency</Badge>}<span className="mute">{fmtDate(l.createdAt)} {fmtTime(l.createdAt)}</span></span></div>) : <p className="mute sm">No one has opened your chart yet.</p>}</Glass>
        </div>
      </div>
    </Page>
  );
}
