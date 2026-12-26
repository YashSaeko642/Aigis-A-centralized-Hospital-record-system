import { Glass, Badge, Empty, Skeleton, Page } from '@/components/ui';
import { useFetch } from '@/hooks/useFetch';
import { fmtDate, fmtTime } from '@/utils/format';
import { adminService } from '@/services';

export function Audit() {
  const { data, loading } = useFetch(adminService.audit);
  return (
    <Page title="Access audit" sub="Every time staff open a patient's data, it is recorded here and shown to the patient.">
      {loading ? <Skeleton /> : data?.length ? <Glass className="tablewrap"><table><thead><tr><th>When</th><th>Who</th><th>Patient</th><th>What they saw</th><th /></tr></thead><tbody>
        {data.map((l) => <tr key={l._id}><td>{fmtDate(l.createdAt)}<div className="mute sm">{fmtTime(l.createdAt)}</div></td><td><b>{l.actorName}</b><div className="mute sm">{l.actorRole} · {l.hospital?.name}</div></td><td>{l.patient?.name}<div className="mute sm">{l.patient?.uhid}</div></td><td>{l.scope}{l.reason && <div className="mute sm">&quot;{l.reason}&quot;</div>}</td><td>{l.emergency && <Badge tone="rose">Emergency</Badge>}</td></tr>)}</tbody></table></Glass>
        : <Empty title="No access yet" hint="Entries appear as staff open charts." />}
    </Page>
  );
}
