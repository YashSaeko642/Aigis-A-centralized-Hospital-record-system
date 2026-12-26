import { Glass, Skeleton, Page } from '@/components/ui';
import { useFetch } from '@/hooks/useFetch';
import { adminService } from '@/services';

export function Overview() {
  const { data, loading } = useFetch(adminService.overview);
  return (
    <Page title="Hospital overview" sub="Admins manage people and review access. Clinical charts are opened through clinical roles, which keeps the audit trail honest.">
      {loading ? <Skeleton /> : data && <div className="grid">
        <Glass className="stat hot lift"><span>Registered patients</span><b>{data.patients}</b></Glass><Glass className="stat lift"><span>Staff accounts</span><b>{data.staff}</b></Glass>
        <Glass className="stat lift"><span>Appointments today</span><b>{data.appointmentsToday}</b></Glass><Glass className="stat lift"><span>Staff on shift</span><b>{data.onShift}</b></Glass>
        <Glass className="stat lift"><span>Emergency accesses (7 days)</span><b>{data.emergencyAccess7d}</b></Glass></div>}
    </Page>
  );
}
