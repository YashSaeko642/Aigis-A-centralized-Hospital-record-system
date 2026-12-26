import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { ProtectedRoute, GuestRoute } from '@/routes/ProtectedRoute';
import { Landing } from '@/pages/landing/Landing';
import { Login } from '@/pages/auth/Login';
import { Signup } from '@/pages/auth/Signup';
import { Shell } from '@/components/layout/Shell';

export default function App() {
  const { loading } = useAuth();
  return (
    <>
      <div className="aurora"><i /><i /><i /></div>
      {!loading && (
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="/signup" element={<GuestRoute><Signup /></GuestRoute>} />
          <Route path="/app/*" element={<ProtectedRoute><Shell /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
    </>
  );
}
