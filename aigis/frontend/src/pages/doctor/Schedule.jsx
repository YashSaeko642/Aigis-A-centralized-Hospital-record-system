import { Link } from 'react-router-dom';
import { Glass, Badge, Empty, Skeleton, Err, Page } from '@/components/ui';
import { useFetch } from '@/hooks/useFetch';
import { useAct } from '@/hooks/useAct';
import { dayLabel } from '@/utils/format';
import { doctorService } from '@/services';

export function Schedule() {
  const { data, loading, error, reload } = useFetch(doctorService.appointments); const act = useAct();
  const surg = useFetch(doctorService.surgeries);
  const set = (id, status) => act(async () => { await doctorService.setStatus(id, status); reload(); }, status === 'completed' ? 'Visit completed. Bill created.' : 'Patient checked in');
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
