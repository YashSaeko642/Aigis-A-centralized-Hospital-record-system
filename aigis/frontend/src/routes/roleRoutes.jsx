import { PatientRoutes } from '@/pages/patient';
import { DoctorRoutes } from '@/pages/doctor';
import { NurseRoutes } from '@/pages/nurse';
import { FinanceRoutes } from '@/pages/finance';
import { ERRoutes } from '@/pages/er';
import { AdminRoutes } from '@/pages/admin';
import { ReceptionRoutes } from '@/pages/reception';

// The workspace shown for each role the user is currently acting as.
export const ROLE_ROUTES = {
  patient: PatientRoutes, doctor: DoctorRoutes, nurse: NurseRoutes,
  finance: FinanceRoutes, er: ERRoutes, admin: AdminRoutes, reception: ReceptionRoutes,
};
