import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { Glass, Badge, Empty, Skeleton, Err, Page, useFetch, fmtTime, fmtDate } from '../ui';
import { ChartPage } from './Chart';

export function NurseRoutes() {
  return (
    <Routes><Route index element={<Navigate to="ward" replace />} /><Route path="ward" element={<Ward />} /><Route path="patient/:id" element={<ChartPage base="nurse" role="nurse" />} /></Routes>
  );
}

function Ward() {
  const { data, loading, error } = useFetch('/nurse/ward');
  return (
    <Page title="Ward board" sub="Patients at your hospital today and procedures coming up. You see nursing details only: allergies, medications and vitals.">
      <Err error={error} />
      {loading ? <Skeleton rows={4} /> : data && (<div className="grid two">
        <div className="stack"><h2>Today&apos;s patients</h2>
          {data.appts.length ? data.appts.map((a) => <Link key={a._id} to={`../patient/${a.patient._id}`}><Glass className="item lift"><div className="when">{a.slot}</div><div style={{ flex: 1 }}><b>{a.patient.name}</b><div className="mute sm">{a.patient.uhid} · with {a.doctor.name}</div></div><Badge tone={a.status === 'checked-in' ? 'amber' : 'mint'}>{a.status}</Badge></Glass></Link>) : <Empty title="No patients on the board" hint="Booked patients show here on the day." />}</div>
        <div className="stack"><h2>Upcoming surgeries</h2>
          {data.surgeries.length ? data.surgeries.map((s) => <Link key={s._id} to={`../patient/${s.patient._id}`}><Glass className="item lift"><div className="when">{fmtTime(s.scheduledAt)}<small>{fmtDate(s.scheduledAt, { day: 'numeric', month: 'short' })}</small></div><div style={{ flex: 1 }}><b>{s.procedure}</b><div className="mute sm">{s.patient.name} · {s.room} · {s.surgeon.name}</div></div></Glass></Link>) : <Empty title="No surgeries" hint="Scheduled procedures appear here." />}</div>
      </div>)}
    </Page>
  );
}
