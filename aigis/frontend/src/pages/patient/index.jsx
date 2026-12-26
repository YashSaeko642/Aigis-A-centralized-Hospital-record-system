import { Routes, Route, Navigate } from 'react-router-dom';
import { Overview } from './Overview';
import { Records } from './Records';
import { Book } from './Book';
import { Bills } from './Bills';
import { Profile } from './Profile';

export function PatientRoutes() {
  return (
    <Routes>
      <Route index element={<Navigate to="overview" replace />} />
      <Route path="overview" element={<Overview />} /><Route path="records" element={<Records />} />
      <Route path="book" element={<Book />} /><Route path="bills" element={<Bills />} /><Route path="profile" element={<Profile />} />
    </Routes>
  );
}
