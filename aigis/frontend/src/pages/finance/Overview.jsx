import { Link } from 'react-router-dom';
import { Glass, Badge, Skeleton, Err, Page } from '@/components/ui';
import { useFetch } from '@/hooks/useFetch';
import { inr } from '@/utils/format';
import { financeService } from '@/services';

export function Overview() {
  const { data, loading, error } = useFetch(financeService.overview);
  return (
    <Page title="Billing overview" sub="Financial view for your hospital. Clinical details are never shown here.">
      <Err error={error} />
      {loading ? <Skeleton rows={3} /> : data && (<div className="stack">
        <div className="grid"><Glass className="stat lift"><span>Billed</span><b>{inr(data.billed)}</b></Glass><Glass className="stat hot lift"><span>Collected</span><b>{inr(data.collected)}</b></Glass>
          <Glass className="stat lift"><span>Outstanding</span><b>{inr(data.outstanding)}</b></Glass><Glass className="stat lift"><span>Claims awaiting insurer</span><b>{data.pendingClaims}</b></Glass></div>
        <h2>Latest bills</h2><Glass className="tablewrap"><table><tbody>{data.recent.map((b) => <tr key={b._id}><td><Link to={`../patient/${b.patient._id}`}><b>{b.patient.name}</b></Link><div className="mute sm">{b.patient.uhid}</div></td><td className="mono">{inr(b.total)}</td><td><Badge tone={b.status === 'paid' ? 'mint' : 'amber'}>{b.status}</Badge></td><td><Badge tone="blue">{b.claim}</Badge></td></tr>)}</tbody></table></Glass>
      </div>)}
    </Page>
  );
}
