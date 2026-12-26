import { Routes, Route, Navigate } from 'react-router-dom';
import { ChartPage } from '@/pages/shared/ChartPage';
import { Ward } from './Ward';

export function NurseRoutes() {
  return (
    <Routes><Route index element={<Navigate to="ward" replace />} /><Route path="ward" element={<Ward />} /><Route path="patient/:id" element={<ChartPage base="nurse" role="nurse" />} /></Routes>
  );
}
