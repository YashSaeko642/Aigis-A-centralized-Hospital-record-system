import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Skeleton, Err } from '@/components/ui';
import { useFetch } from '@/hooks/useFetch';
import { useAct } from '@/hooks/useAct';
import { chartService } from '@/services';
import { ChartView } from '@/components/chart/ChartView';
import { RecordForm } from '@/components/chart/RecordForm';
import { VitalsForm } from '@/components/chart/VitalsForm';
import { ClinicalSummaryForm } from '@/components/chart/ClinicalSummaryForm';

export function ChartPage({ base, role }) {
  const { id } = useParams();
  const { data, error, loading, reload } = useFetch(() => chartService.get(base, id), [base, id]);
  const act = useAct(); const [modal, setModal] = useState(false);
  if (loading) return <Skeleton rows={4} />;
  if (error) return <><Err error={error} /><Link className="btn ghost sm" style={{ marginTop: 12 }} to={`/app/${role}`}>Back</Link></>;
  return (
    <div className="page-in">
      <ChartView view={data}>
        {role === 'doctor' && <button className="btn" onClick={() => setModal('rec')}>Add record</button>}
        {role === 'doctor' && <button className="btn ghost" onClick={() => setModal('summary')}>Update clinical summary</button>}
        {role === 'nurse' && <button className="btn" onClick={() => setModal('vit')}>Record vitals</button>}
      </ChartView>
      {modal === 'rec' && <RecordForm id={id} onClose={() => setModal(false)} onDone={() => { setModal(false); reload(); }} act={act} />}
      {modal === 'summary' && <ClinicalSummaryForm id={id} current={data.critical} onClose={() => setModal(false)} onDone={() => { setModal(false); reload(); }} act={act} />}
      {modal === 'vit' && <VitalsForm id={id} onClose={() => setModal(false)} onDone={() => { setModal(false); reload(); }} act={act} />}
    </div>
  );
}
