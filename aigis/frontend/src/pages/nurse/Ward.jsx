import { Link } from 'react-router-dom';
import { Glass, Badge, Empty, Skeleton, Err, Page } from '@/components/ui';
import { useFetch } from '@/hooks/useFetch';
import { fmtDate, fmtTime } from '@/utils/format';
import { nurseService } from '@/services';

export function Ward() {
  const { data, loading, error } = useFetch(nurseService.ward);
  return (
    <Page title="Ward board" sub="Current IPD admissions, their booked appointments, treatment plans, and latest shift care check.">
      <Err error={error} />
      {loading ? <Skeleton rows={4} /> : data && <div className="stack">
        <h2>Admitted patients <Badge tone="rose">IPD</Badge></h2>
        {data.admissions.length ? <div className="grid two">{data.admissions.map((a) => {
          const latest = data.latestCareByPatient?.[a.patient._id];
          const treatments = (a.treatments || []).filter((t) => ['planned', 'in-progress'].includes(t.status));
          return <Link key={a._id} to={`../patient/${a.patient._id}`}><Glass className="pad stack lift">
            <div className="row between"><div><b>{a.patient.name}</b><div className="mute sm">{a.patient.uhid} · {a.ward || 'Ward unassigned'} {a.bed ? `· Bed ${a.bed}` : ''}</div></div><Badge tone="rose">IPD</Badge></div>
            <div className="mute sm">Admitted {fmtDate(a.admittedAt)}{a.diagnosis ? ` · ${a.diagnosis}` : ''}</div>
            <div><b className="sm">Upcoming IPD treatments</b>{treatments.length ? treatments.map((t) => <div className="sm" key={t._id}>{t.title}{t.scheduledAt ? ` · ${fmtDate(t.scheduledAt)} ${fmtTime(t.scheduledAt)}` : ''}</div>) : <div className="mute sm">No upcoming treatments listed.</div>}</div>
            <div><b className="sm">Latest care check</b>{latest ? <div className="row sm" style={{ flexWrap: 'wrap' }}><Badge tone="gray">{latest.shiftPeriod || 'Shift'} · {fmtDate(latest.date)} {fmtTime(latest.date)}</Badge><Badge tone={latest.medicationStatus === 'given' ? 'mint' : 'amber'}>Medication {latest.medicationStatus || 'not recorded'}</Badge><Badge tone={latest.hygieneStatus === 'maintained' ? 'mint' : 'amber'}>Hygiene {latest.hygieneStatus || 'not recorded'}</Badge></div> : <div className="mute sm">No care checks recorded.</div>}</div>
          </Glass></Link>;
        })}</div> : <Empty title="No current IPD admissions" hint="Admitted patients appear here after reception records an admission." />}

        <h2 style={{ marginTop: 12 }}>Upcoming appointments for admitted patients</h2>
        {data.admittedAppointments.length ? data.admittedAppointments.map((a) => <Link key={a._id} to={`../patient/${a.patient._id}`}><Glass className="item lift"><div className="when">{a.slot}<small>{fmtDate(a.date)}</small></div><div style={{ flex: 1 }}><b>{a.patient.name}</b><div className="mute sm">{a.patient.uhid} · with {a.doctor?.name || 'Doctor'} · {a.reason || 'No reason given'}</div></div><Badge tone={a.status === 'checked-in' ? 'amber' : 'mint'}>{a.status}</Badge></Glass></Link>) : <Empty title="No upcoming appointments" hint="Appointments booked for currently admitted patients appear here." />}

        <h2 style={{ marginTop: 12 }}>Upcoming surgeries</h2>
        {data.surgeries.length ? data.surgeries.map((s) => <Link key={s._id} to={`../patient/${s.patient._id}`}><Glass className="item lift"><div className="when">{fmtTime(s.scheduledAt)}<small>{fmtDate(s.scheduledAt)}</small></div><div style={{ flex: 1 }}><b>{s.procedure}</b><div className="mute sm">{s.patient.name} · {s.room} · {s.surgeon.name}</div></div></Glass></Link>) : <Empty title="No surgeries" hint="Scheduled procedures appear here." />}
      </div>}
    </Page>
  );
}
