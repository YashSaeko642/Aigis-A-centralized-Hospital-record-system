import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './auth';
import Landing from './pages/Landing';
import { Login, Signup } from './pages/Auth';
import Shell from './pages/Shell';

export default function App() {
  const { user, loading } = useAuth();
  return (
    <>
      <div className="aurora"><i /><i /><i /></div>
      {loading ? null : (
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={user ? <Navigate to="/app" replace /> : <Login />} />
          <Route path="/signup" element={user ? <Navigate to="/app" replace /> : <Signup />} />
          <Route path="/app/*" element={user ? <Shell /> : <Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
    </>
  );
}
