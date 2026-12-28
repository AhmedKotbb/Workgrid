import { Navigate, Outlet } from 'react-router';
import { LoadingState } from '../../components/LoadingState';
import { useAuth } from './AuthProvider';

export function RequireAuth() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingState label="Loading session..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
