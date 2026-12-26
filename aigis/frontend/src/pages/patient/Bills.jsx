import { Glass, Badge, Empty, Skeleton, Page } from '@/components/ui';
import { useFetch } from '@/hooks/useFetch';
import { fmtDate, inr } from '@/utils/format';
import { patientService } from '@/services';

export function Bills() {
  const { data, loading } = useFetch(patientService.bills);
  return (
    <Page title="Bills" sub="Charges from every hospital, with insurance claim status.">
      {loading ? <Skeleton /> : data?.length ? <Glass className="tablewrap"><table><thead><tr><th>Date</th><th>Hospital</th><th>Items</th><th>Total</th><th>Status</th><th>Claim</th></tr></thead><tbody>
        {data.map((b) => <tr key={b._id}><td>{fmtDate(b.createdAt)}</td><td>{b.hospital?.name}</td><td>{b.items.map((i) => i.desc).join(', ')}</td><td className="mono">{inr(b.total)}</td><td><Badge tone={b.status === 'paid' ? 'mint' : 'amber'}>{b.status}</Badge></td><td><Badge tone="blue">{b.claim}</Badge></td></tr>)}</tbody></table></Glass>
        : <Empty title="No bills" hint="Bills appear after a completed visit." />}
    </Page>
  );
}
