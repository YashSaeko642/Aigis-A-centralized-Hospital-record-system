import { Routes, Route, Navigate } from 'react-router-dom';
import { ChartPage } from '@/pages/shared/ChartPage';
import { Overview } from './Overview';
import { Bills } from './Bills';

export function FinanceRoutes() {
  return (
    <Routes><Route index element={<Navigate to="overview" replace />} /><Route path="overview" element={<Overview />} /><Route path="bills" element={<Bills />} /><Route path="patient/:id" element={<ChartPage base="finance" role="finance" />} /></Routes>
  );
}
