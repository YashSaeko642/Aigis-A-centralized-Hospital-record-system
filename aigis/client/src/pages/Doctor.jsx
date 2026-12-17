import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { Glass, Badge, Empty, Skeleton, Err, Page, Modal, Field, useFetch, useAct, fmtDate, fmtTime, dayLabel } from '../ui';
import { ChartPage, PatientSearch } from './Chart';
import { api } from '../api';

export function DoctorRoutes() {
  return (
    <Routes>
      <Route index element={<Navigate to="today" replace />} />
      <Route path="today" element={<Schedule />} /><Route path="patients" element={<Patients />} />
      <Route path="surgeries" element={<Surgeries />} /><Route path="patient/:id" element={<ChartPage base="doctor" role="doctor" />} />
    </Routes>
  );
}

function Schedule() {
  const { data, loading, error, reload } = useFetch('/doctor/appointments'); const act = useAct();
  const surg = useFetch('/doctor/surgeries');
  const set = (id, status) => act(async () => { await api(`/doctor/appointments/${id}`, { method: 'PATCH', body: { status } }); reload(); }, status === 'completed' ? 'Visit completed. Bill created.' : 'Patient checked in');
  const today = new Date().toLocaleDateString('sv');
  const todays = (data || []).filter((a) => a.date === today), later = (data || []).filter((a) => a.date > today);
  const Row = ({ a }) => (
    <Glass className="item lift"><div className="when">{a.slot}<small>{dayLabel(a.date)}</small></div>
      <div style={{ flex: 1 }}><b>{a.patient.name}</b><div className="mute sm">{a.patient.uhid} · {a.reason || 'No reason given'}</div></div>
      <Badge tone={a.status === 'checked-in' ? 'amber' : a.status === 'completed' ? 'gray' : 'mint'}>{a.status}</Badge>
      <div className="row">
        {a.status === 'booked' && a.date === today && <button className="btn ghost sm" onClick={() => set(a._id, 'checked-in')}>Check in</button>}
        {a.status !== 'completed' && a.date === today && <button className="btn ghost sm" onClick={() => set(a._id, 'completed')}>Complete</button>}
        <Link className="btn sm" to={`../patient/${a.patient._id}`}>Open chart</Link></div></Glass>);
  return (
    <Page title="Your schedule" sub="Clock in above, then work through today's patients.">
      <Err error={error} />
      <div className="grid" style={{ marginBottom: 22 }}>
        <Glass className="stat hot lift"><span>Patients today</span><b>{todays.length}</b></Glass>
        <Glass className="stat lift"><span>Upcoming later</span><b>{later.length}</b></Glass>
        <Glass className="stat lift"><span>Surgeries ahead</span><b>{surg.data?.length ?? '–'}</b></Glass></div>
      {loading ? <Skeleton rows={3} /> : (<div className="stack">
        <h2>Today</h2>{todays.length ? todays.map((a) => <Row key={a._id} a={a} />) : <Empty title="Clear day" hint="No appointments today." />}
        <h2 style={{ marginTop: 14 }}>Coming up</h2>{later.length ? later.map((a) => <Row key={a._id} a={a} />) : <Empty title="Nothing booked" hint="New bookings show up here." />}</div>)}
    </Page>
  );
}

function Patients() {
  const { data, loading } = useFetch('/doctor/patients');
  return (
    <Page title="My patients" sub="Patients you have an appointment, surgery or record with. Other charts are closed unless it is an emergency.">
      <div className="stack">
        <h3>Find a patient</h3><PatientSearch to="../patient" />
        <h3 style={{ marginTop: 10 }}>In your care</h3>
        {loading ? <Skeleton /> : data?.length ? <div className="grid">{data.map((p) => <Link key={p.id} to={`../patient/${p.id}`}><Glass className="pad lift"><div className="row"><div className="avatar" style={{ width: 42, height: 42, fontSize: 16 }}>{p.name[0]}</div><div><b>{p.name}</b><div className="mute sm">{p.uhid} · {p.age} yrs</div></div></div></Glass></Link>)}</div> : <Empty title="No patients yet" hint="Patients appear once you have a visit with them." />}
      </div>
    </Page>
  );
}

function Surgeries() {
  const { data, loading, reload } = useFetch('/doctor/surgeries'); const act = useAct(); const [open, setOpen] = useState(false);
  return (
    <Page title="Surgeries" sub="Procedures where you are the lead surgeon." actions={<button className="btn" onClick={() => setOpen(true)}>Schedule surgery</button>}>
      {loading ? <Skeleton /> : data?.length ? <div className="list">{data.map((s) => (
        <Glass key={s._id} className="item lift"><div className="when">{fmtTime(s.scheduledAt)}<small>{dayLabel(new Date(s.scheduledAt).toLocaleDateString('sv'))}</small></div>
          <div style={{ flex: 1 }}><b>{s.procedure}</b><div className="mute sm">{s.patient.name} · {s.patient.uhid} · {s.room} · {s.durationMins} min</div></div>
          <Link className="btn ghost sm" to={`../patient/${s.patient._id}`}>Open chart</Link></Glass>))}</div> : <Empty title="No surgeries scheduled" hint="Schedule one with the button above." />}
      {open && <SurgeryForm onClose={() => setOpen(false)} act={act} onDone={() => { setOpen(false); reload(); }} />}
    </Page>
  );
}

function SurgeryForm({ onClose, onDone, act }) {
  const [q, setQ] = useState(''); const [res, setRes] = useState([]); const [pt, setPt] = useState(null);
  const [f, setF] = useState({ procedure: '', room: '', when: '', durationMins: 90 });
  useEffect(() => { if (q.length > 1 && !pt) api(`/staff/patients/search?q=${encodeURIComponent(q)}`).then(setRes).catch(() => {}); else setRes([]); }, [q, pt]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => { e.preventDefault(); if (!pt) return; const ok = await act(() => api('/doctor/surgeries', { method: 'POST', body: { patientId: pt.id, procedure: f.procedure, room: f.room, scheduledAt: f.when, durationMins: +f.durationMins } }), 'Surgery scheduled'); if (ok) onDone(); };
  return (
    <Modal title="Schedule surgery" onClose={onClose}>
      <form className="form" onSubmit={save}>
        <Field label="Patient (name or Aigis ID)">{pt ? <div className="row between"><b>{pt.name} · {pt.uhid}</b><button type="button" className="btn ghost sm" onClick={() => { setPt(null); setQ(''); }}>Change</button></div> : <input value={q} onChange={(e) => setQ(e.target.value)} />}</Field>
        {res.map((p) => <button type="button" key={p.id} className="btn ghost" onClick={() => setPt(p)}>{p.name} · {p.uhid}</button>)}
        <Field label="Procedure"><input value={f.procedure} onChange={set('procedure')} required /></Field>
        <div className="form two"><Field label="Room"><input value={f.room} onChange={set('room')} /></Field><Field label="Duration (min)"><input type="number" value={f.durationMins} onChange={set('durationMins')} /></Field></div>
        <Field label="Date and time"><input type="datetime-local" value={f.when} onChange={set('when')} required /></Field>
        <button className="btn" disabled={!pt}>Schedule</button>
      </form>
    </Modal>
  );
}
