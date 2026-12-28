import { Navigate, Outlet, useParams } from 'react-router';
import { LoadingState } from '../../components/LoadingState';
import { trpc } from '../../lib/trpc';

export function RequireOrg() {
  const { orgSlug = '' } = useParams();
  const orgQuery = trpc.organization.get.useQuery(
    { organizationSlug: orgSlug },
    { retry: false },
  );

  if (orgQuery.isLoading) {
    return <LoadingState label="Loading organization..." />;
  }

  if (orgQuery.error || !orgQuery.data) {
    return <Navigate to="/orgs" replace />;
  }

  return <Outlet />;
}
