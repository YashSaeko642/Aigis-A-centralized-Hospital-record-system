export const ROLE_LABEL = { patient: 'Patient', doctor: 'Doctor', nurse: 'Nurse', finance: 'Finance', er: 'Emergency', admin: 'Admin' };
export const ROLE_ORDER = ['admin', 'doctor', 'nurse', 'finance', 'er', 'patient'];

// Sidebar links per role: [path segment, label]
export const NAV = {
  patient: [['overview', 'Overview'], ['records', 'My records'], ['book', 'Appointments'], ['bills', 'Bills'], ['profile', 'Profile & privacy']],
  doctor: [['today', 'Schedule'], ['patients', 'My patients'], ['surgeries', 'Surgeries']],
  nurse: [['ward', 'Ward board']],
  finance: [['overview', 'Billing overview'], ['bills', 'Bills & claims']],
  er: [['access', 'Emergency access']],
  admin: [['overview', 'Overview'], ['users', 'People'], ['audit', 'Access audit']],
};
