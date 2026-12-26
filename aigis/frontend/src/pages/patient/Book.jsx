import { useState, useEffect } from 'react';
import { Glass, Badge, Empty, Skeleton, Page, Field } from '@/components/ui';
import { useFetch } from '@/hooks/useFetch';
import { useAct } from '@/hooks/useAct';
import { inr, dayLabel } from '@/utils/format';
import { directoryService, patientService } from '@/services';

export function Book() {
  const act = useAct();
  const docs = useFetch(directoryService.doctors); const mine = useFetch(patientService.appointments);
  const [dept, setDept] = useState('All'); const [doc, setDoc] = useState(null); const [date, setDate] = useState(null);
  const [slots, setSlots] = useState([]); const [slot, setSlot] = useState(null); const [reason, setReason] = useState('');
  const days = Array.from({ length: 10 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d; });
  const key = (d) => d.toLocaleDateString('sv');
  useEffect(() => { setSlot(null); if (doc && date) directoryService.slots(doc._id, date).then(setSlots).catch(() => setSlots([])); }, [doc, date]);
  const depts = ['All', ...new Set((docs.data || []).map((d) => d.department))];
  const book = async () => { const ok = await act(() => patientService.book({ doctorId: doc._id, date, slot, reason }), 'Appointment booked'); if (ok) { setSlot(null); setReason(''); mine.reload(); directoryService.slots(doc._id, date).then(setSlots); } };
  const cancel = (id) => act(async () => { await patientService.cancel(id); mine.reload(); }, 'Appointment cancelled');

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
