import { Navigate, Route, Routes } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage.jsx';
import DocumentPage from './pages/DocumentPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import { useAuth } from './auth.jsx';

function ProtectedRoute({ children }) { const { user, loading } = useAuth(); if (loading) return <main className="route-loading">Loading your workspace…</main>; return user ? children : <Navigate to="/login" replace />; }
function LoginRoute() { const { user, loading } = useAuth(); if (loading) return <main className="route-loading">Loading your workspace…</main>; return user ? <Navigate to="/dashboard" replace /> : <LoginPage />; }

export default function App() {
  return <Routes>
    <Route path="/login" element={<LoginRoute />} />
    <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
    <Route path="/documents/:id" element={<ProtectedRoute><DocumentPage /></ProtectedRoute>} />
    <Route path="/" element={<LoginRoute />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
