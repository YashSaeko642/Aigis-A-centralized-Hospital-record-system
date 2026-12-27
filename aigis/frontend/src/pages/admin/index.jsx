import { Routes, Route, Navigate } from 'react-router-dom';
import { Overview } from './Overview';
import { Users } from './Users';
import { Audit } from './Audit';
import { Admissions } from '@/pages/reception';

export function AdminRoutes() {
  return <Routes><Route index element={<Navigate to="overview" replace />} /><Route path="overview" element={<Overview />} /><Route path="users" element={<Users />} /><Route path="admissions" element={<Admissions />} /><Route path="audit" element={<Audit />} /></Routes>;
}
