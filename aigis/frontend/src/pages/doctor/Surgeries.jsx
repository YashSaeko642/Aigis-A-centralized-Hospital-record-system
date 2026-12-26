import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Glass, Empty, Skeleton, Page, Field } from '@/components/ui';
import { Modal } from '@/components/Modal';
import { useFetch } from '@/hooks/useFetch';
import { useAct } from '@/hooks/useAct';
import { fmtTime, dayLabel } from '@/utils/format';
import { staffService, doctorService } from '@/services';

export function Surgeries() {
  const { data, loading, reload } = useFetch(doctorService.surgeries); const act = useAct(); const [open, setOpen] = useState(false);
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
  useEffect(() => { if (q.length > 1 && !pt) staffService.searchPatients(q).then(setRes).catch(() => {}); else setRes([]); }, [q, pt]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => { e.preventDefault(); if (!pt) return; const ok = await act(() => doctorService.createSurgery({ patientId: pt.id, procedure: f.procedure, room: f.room, scheduledAt: f.when, durationMins: +f.durationMins }), 'Surgery scheduled'); if (ok) onDone(); };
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
