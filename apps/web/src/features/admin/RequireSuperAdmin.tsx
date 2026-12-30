import { Navigate, Outlet } from 'react-router';
import { Card } from '../../components/Card';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import { useAuth } from '../auth/AuthProvider';

export function RequireSuperAdmin() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingState label="Loading session..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!user.isSuperAdmin) {
    return (
      <Card>
        <PageHeader
          title="Forbidden"
          description="You do not have permission to open the Super Admin area."
        />
      </Card>
    );
  }

  return <Outlet />;
}
