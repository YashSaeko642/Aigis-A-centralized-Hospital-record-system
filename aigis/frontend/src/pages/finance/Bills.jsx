import { Glass, Empty, Skeleton, Page } from '@/components/ui';
import { useFetch } from '@/hooks/useFetch';
import { useAct } from '@/hooks/useAct';
import { fmtDate, inr } from '@/utils/format';
import { financeService } from '@/services';
import { PatientSearch } from '@/components/chart/PatientSearch';

export function Bills() {
  const { data, loading, reload } = useFetch(financeService.bills); const act = useAct();
  const patch = (id, body) => act(async () => { await financeService.updateBill(id, body); reload(); }, 'Bill updated');
  return (
    <Page title="Bills & claims" sub="Mark payments and update insurance claims.">
      <div style={{ marginBottom: 18 }}><PatientSearch to="../patient" /></div>
      {loading ? <Skeleton /> : data?.length ? <Glass className="tablewrap"><table><thead><tr><th>Patient</th><th>Date</th><th>Items</th><th>Total</th><th>Payment</th><th>Insurance claim</th></tr></thead><tbody>
        {data.map((b) => <tr key={b._id}><td><b>{b.patient.name}</b><div className="mute sm">{b.patient.uhid}</div></td><td>{fmtDate(b.createdAt)}</td><td>{b.items.map((i) => i.desc).join(', ')}</td><td className="mono">{inr(b.total)}</td>
          <td><select value={b.status} onChange={(e) => patch(b._id, { status: e.target.value })}><option>unpaid</option><option>paid</option></select></td>
          <td><select value={b.claim} onChange={(e) => patch(b._id, { claim: e.target.value })}>{['none', 'submitted', 'approved', 'rejected'].map((c) => <option key={c}>{c}</option>)}</select></td></tr>)}</tbody></table></Glass> : <Empty title="No bills yet" hint="Bills are created when a doctor completes a visit." />}
    </Page>
  );
}
