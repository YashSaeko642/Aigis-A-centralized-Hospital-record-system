import { useState } from 'react';
import { Glass, Badge } from '@/components/ui';
import { fmtDate } from '@/utils/format';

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
        {r.shiftPeriod && <div className="chips"><Badge tone="blue">{r.shiftPeriod} shift</Badge>{r.medicationStatus && <Badge tone={r.medicationStatus === 'given' ? 'mint' : 'amber'}>Medication {r.medicationStatus}</Badge>}{r.hygieneStatus && <Badge tone={r.hygieneStatus === 'maintained' ? 'mint' : 'amber'}>Hygiene {r.hygieneStatus}</Badge>}</div>}
        {r.privateNotes && <div className="kv"><small>Your private notes</small>{r.privateNotes}</div>}
        {r.vitals && Object.values(r.vitals).some(Boolean) && (
          <div className="chips">{r.vitals.bp && <Badge tone="gray">BP {r.vitals.bp}</Badge>}{r.vitals.pulse && <Badge tone="gray">Pulse {r.vitals.pulse}</Badge>}{r.vitals.temp && <Badge tone="gray">{r.vitals.temp}°C</Badge>}{r.vitals.spo2 && <Badge tone="gray">SpO₂ {r.vitals.spo2}%</Badge>}{r.vitals.weight && <Badge tone="gray">{r.vitals.weight} kg</Badge>}</div>)}
        {r.prescriptions?.length > 0 && <div className="kv"><small>Prescriptions</small>{r.prescriptions.map((p, i) => <div key={i}>{p.drug} · {p.dose} · {p.duration}</div>)}</div>}
        {r.labResults?.length > 0 && <div className="kv"><small>Results</small>{r.labResults.map((l, i) => <div className="lab" key={i}><span>{l.test}</span><span>{l.value}</span><span className="mute">{l.range}</span><Badge tone={/low|high/i.test(l.flag) ? 'amber' : 'mint'}>{l.flag}</Badge></div>)}</div>}
      </div></div></div>
    </Glass>
  );
}
