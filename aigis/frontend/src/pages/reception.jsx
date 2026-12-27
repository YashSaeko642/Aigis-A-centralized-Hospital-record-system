import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Badge, Empty, Field, Glass, Page, Skeleton } from '@/components/ui';
import { useFetch } from '@/hooks/useFetch';
import { useAct } from '@/hooks/useAct';
import { fmtDate, fmtTime } from '@/utils/format';
import { intakeService, staffService } from '@/services';

export function ReceptionRoutes() {
  return <Routes><Route index element={<Navigate to="admissions" replace />} /><Route path="admissions" element={<Admissions />} /></Routes>;
}

export function Admissions() {
  const { data, loading, reload } = useFetch(intakeService.admissions);
  const act = useAct();
  const [query, setQuery] = useState('');
  const [matches, setMatches] = useState([]);
  const [patient, setPatient] = useState(null);
  const [form, setForm] = useState({ ward: '', bed: '', diagnosis: '', treatments: '' });
  const [treatmentForms, setTreatmentForms] = useState({});
  const search = async (value) => {
    setQuery(value);
    setPatient(null);
    try { setMatches(value.trim().length > 1 ? await staffService.searchPatients(value) : []); } catch { setMatches([]); }
  };
  const admit = async (e) => {
    e.preventDefault();
    const ok = await act(() => intakeService.admit({ patientId: patient.id, ...form }), 'Patient admitted to IPD');
    if (ok) { setPatient(null); setQuery(''); setMatches([]); setForm({ ward: '', bed: '', diagnosis: '', treatments: '' }); reload(); }
  };
  const discharge = (id) => act(async () => { await intakeService.discharge(id); reload(); }, 'Patient discharged');
  const addTreatment = (admissionId) => act(async () => {
    const current = treatmentForms[admissionId] || {};
    await intakeService.addTreatment(admissionId, current);
    setTreatmentForms({ ...treatmentForms, [admissionId]: {} });
    reload();
  }, 'Treatment added to IPD plan');
  const current = (data || []).filter((a) => a.status === 'admitted');
  return (
    <Page title="Admissions" sub="Reception manages IPD admission status and upcoming inpatient treatments. Patients without an active admission are tracked as OPD.">
      <Glass className="pad stack">
        <h2>Admit patient to IPD</h2>
        <Field label="Find registered patient"><input value={query} onChange={(e) => search(e.target.value)} placeholder="Name or Aigis ID" /></Field>
        {matches.map((p) => {
          const active = (data || []).some((a) => a.status === 'admitted' && String(a.patient?._id) === String(p.id));
          return <button type="button" key={p.id} className="btn ghost" disabled={active} onClick={() => { setPatient(p); setQuery(`${p.name} · ${p.uhid}`); setMatches([]); }}>{p.name} · {p.uhid} {active ? '(already IPD)' : '(OPD)'}</button>;
        })}
        {patient && <form className="form" onSubmit={admit}>
          <p><b>{patient.name}</b> <Badge tone="blue">OPD</Badge></p>
          <div className="form two"><Field label="Ward"><input value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })} /></Field><Field label="Bed"><input value={form.bed} onChange={(e) => setForm({ ...form, bed: e.target.value })} /></Field></div>
          <Field label="Admission diagnosis / reason"><input value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} /></Field>
          <Field label="Upcoming IPD treatments (comma separated)"><textarea value={form.treatments} onChange={(e) => setForm({ ...form, treatments: e.target.value })} placeholder="e.g. Imaging, wound dressing" /></Field>
          <button className="btn">Confirm IPD admission</button>
        </form>}
      </Glass>
      <h2 style={{ marginTop: 24 }}>Current IPD admissions</h2>
      {loading ? <Skeleton rows={3} /> : current.length ? <div className="stack">{current.map((a) => {
        const tf = treatmentForms[a._id] || {};
        return <Glass key={a._id} className="pad stack">
          <div className="row between"><div><b>{a.patient.name}</b> <Badge tone="rose">IPD</Badge><div className="mute sm">{a.patient.uhid} · Admitted {fmtDate(a.admittedAt)} · {a.ward || 'Ward not assigned'} {a.bed ? `· Bed ${a.bed}` : ''}</div></div><button className="btn ghost sm" onClick={() => discharge(a._id)}>Discharge</button></div>
          {a.diagnosis && <div className="mute sm">{a.diagnosis}</div>}
          <div><b>Upcoming treatments</b>{a.treatments?.length ? a.treatments.map((t) => <div className="row between sm" key={t._id}><span>{t.title}{t.scheduledAt ? ` · ${fmtDate(t.scheduledAt)} ${fmtTime(t.scheduledAt)}` : ''}</span><Badge tone={t.status === 'completed' ? 'gray' : 'amber'}>{t.status}</Badge></div>) : <p className="mute sm">No treatment plan entered.</p>}</div>
          <div className="form two"><Field label="Add treatment"><input value={tf.title || ''} onChange={(e) => setTreatmentForms({ ...treatmentForms, [a._id]: { ...tf, title: e.target.value } })} /></Field><Field label="Scheduled time"><input type="datetime-local" value={tf.scheduledAt || ''} onChange={(e) => setTreatmentForms({ ...treatmentForms, [a._id]: { ...tf, scheduledAt: e.target.value } })} /></Field></div>
          <button className="btn ghost sm" disabled={!tf.title?.trim()} onClick={() => addTreatment(a._id)}>Add to treatment plan</button>
        </Glass>;
      })}</div> : <Empty title="No current IPD admissions" hint="Search for a registered patient above to admit them." />}
    </Page>
  );
}
