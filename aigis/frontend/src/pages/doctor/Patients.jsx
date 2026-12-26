import { Link } from 'react-router-dom';
import { Glass, Empty, Skeleton, Page } from '@/components/ui';
import { useFetch } from '@/hooks/useFetch';
import { doctorService } from '@/services';
import { PatientSearch } from '@/components/chart/PatientSearch';

export function Patients() {
  const { data, loading } = useFetch(doctorService.patients);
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
