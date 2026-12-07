import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="spinner-wrap" role="status" aria-label="Checking authentication">
        <div className="spinner" />
        <p>Verifying session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    const fallbackRoute =
      user?.role === 'admin'
        ? '/dashboard/admin'
        : user?.role === 'doctor'
          ? '/dashboard/doctor'
          : '/dashboard/patient';
    return <Navigate to={fallbackRoute} replace />;
  }

  return children;
}
