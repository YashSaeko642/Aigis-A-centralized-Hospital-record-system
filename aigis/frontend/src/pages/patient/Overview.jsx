import { Link } from 'react-router-dom';
import { Glass, Badge, Empty, Skeleton, Err, Page } from '@/components/ui';
import { useFetch } from '@/hooks/useFetch';
import { inr, dayLabel } from '@/utils/format';
import { patientService } from '@/services';

export function Overview() {
  const { data, loading, error } = useFetch(patientService.overview);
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
