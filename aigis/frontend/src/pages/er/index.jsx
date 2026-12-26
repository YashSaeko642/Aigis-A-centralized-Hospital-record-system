import { Routes, Route, Navigate } from 'react-router-dom';
import { Access } from './Access';

export function ERRoutes() {
  return <Routes><Route index element={<Navigate to="access" replace />} /><Route path="access" element={<Access />} /></Routes>;
}
