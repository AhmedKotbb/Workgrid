import { Navigate, Outlet, useParams } from 'react-router';
import { trpc } from '../../lib/trpc';

export function RequireOrg() {
  const { orgSlug = '' } = useParams();
  const orgQuery = trpc.organization.get.useQuery(
    { organizationSlug: orgSlug },
    { retry: false },
  );

  if (orgQuery.isLoading) {
    return <p>Loading organization...</p>;
  }

  if (orgQuery.error || !orgQuery.data) {
    return <Navigate to="/orgs" replace />;
  }

  return <Outlet />;
}
