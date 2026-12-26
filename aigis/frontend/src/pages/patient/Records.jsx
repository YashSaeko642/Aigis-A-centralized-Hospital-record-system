import { useState } from 'react';
import { Empty, Skeleton, Err, Page } from '@/components/ui';
import { useFetch } from '@/hooks/useFetch';
import { patientService } from '@/services';
import { RecordCard } from '@/components/chart/RecordCard';

export function Records() {
  const { data, loading, error } = useFetch(patientService.records);
  const [type, setType] = useState('all');
  const list = (data || []).filter((r) => type === 'all' || r.type === type);
  return (
    <Page title="My records" sub="Visits, labs and prescriptions from every hospital. Private doctor notes never appear here.">
      <div className="row" style={{ marginBottom: 16 }}>{['all', 'consultation', 'lab', 'imaging', 'vitals', 'procedure'].map((t) => <button key={t} className={`btn sm ${type === t ? '' : 'ghost'}`} onClick={() => setType(t)}>{t}</button>)}</div>
      <Err error={error} />{loading ? <Skeleton rows={4} /> : list.length ? <div className="tl">{list.map((r) => <RecordCard key={r._id} r={{ ...r, id: r._id }} />)}</div> : <Empty title="No records here" hint="Records appear after a visit." />}
    </Page>
  );
}
