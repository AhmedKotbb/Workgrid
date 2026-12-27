import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../auth/AuthProvider';

export function RequireSuperAdmin() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <p>Loading session...</p>;
  }

  if (!user?.isSuperAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
