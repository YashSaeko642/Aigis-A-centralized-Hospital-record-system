import { Routes, Route, Navigate } from 'react-router-dom';
import { ChartPage } from '@/pages/shared/ChartPage';
import { Schedule } from './Schedule';
import { Patients } from './Patients';
import { Surgeries } from './Surgeries';

export function DoctorRoutes() {
  return (
    <Routes>
      <Route index element={<Navigate to="today" replace />} />
      <Route path="today" element={<Schedule />} /><Route path="patients" element={<Patients />} />
      <Route path="surgeries" element={<Surgeries />} /><Route path="patient/:id" element={<ChartPage base="doctor" role="doctor" />} />
    </Routes>
  );
}
