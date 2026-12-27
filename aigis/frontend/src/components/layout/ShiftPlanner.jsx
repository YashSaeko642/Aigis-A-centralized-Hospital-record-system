import { useState } from 'react';
import { Badge, Field } from '@/components/ui';
import { useFetch } from '@/hooks/useFetch';
import { useAct } from '@/hooks/useAct';
import { staffService } from '@/services';

const today = () => new Date().toLocaleDateString('sv');

export function ShiftPlanner() {
  const { data, reload } = useFetch(staffService.schedules);
  const act = useAct();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ date: today(), period: 'morning', startTime: '07:00', endTime: '15:00', note: '' });
  const save = (e) => {
    e.preventDefault();
    act(async () => { await staffService.saveSchedule(form); reload(); }, 'Shift scheduled');
  };
  const cancel = (id) => act(async () => { await staffService.cancelSchedule(id); reload(); }, 'Shift removed');
  return <div className="stack" style={{ marginTop: 8 }}>
    <button className="btn ghost sm" onClick={() => setOpen(!open)}>{open ? 'Close shift planner' : 'Plan work shifts'}</button>
    {open && <div className="stack">
      <form className="form" onSubmit={save}>
        <div className="form two">
          <Field label="Work date"><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></Field>
          <Field label="Shift"><select value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })}><option value="morning">Morning</option><option value="afternoon">Afternoon</option><option value="evening">Evening</option></select></Field>
          <Field label="Starts"><input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} required /></Field>
          <Field label="Ends"><input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} required /></Field>
        </div>
        <Field label="Note (optional)"><input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></Field>
        <button className="btn sm">Save shift</button>
      </form>
      <div className="stack sm"><b>My scheduled shifts</b>
        {data?.length ? data.map((s) => <div className="row between sm" key={s._id}><span>{s.date} · {s.period} · {s.startTime}–{s.endTime}{s.note ? ` · ${s.note}` : ''}</span><span className="row"><Badge tone={s.status === 'scheduled' ? 'mint' : 'gray'}>{s.status}</Badge>{s.status === 'scheduled' && <button className="btn ghost sm" onClick={() => cancel(s._id)}>Remove</button>}</span></div>) : <span className="mute">No shifts scheduled.</span>}
      </div>
    </div>}
  </div>;
}
