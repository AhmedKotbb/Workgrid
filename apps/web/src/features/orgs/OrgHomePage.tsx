import { Link, useParams } from 'react-router';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import { trpc } from '../../lib/trpc';
import { OrganizationDashboard } from '../dashboard/OrganizationDashboard';
import { PersonalDashboard } from '../dashboard/PersonalDashboard';

export function OrgHomePage() {
  const { orgSlug = '' } = useParams();
  const orgQuery = trpc.organization.get.useQuery({ organizationSlug: orgSlug });

  if (orgQuery.isLoading) {
    return <LoadingState label="Loading organization..." />;
  }

  if (orgQuery.error || !orgQuery.data) {
    return <ErrorState message="Organization not found." />;
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Home"
        description={`${orgQuery.data.name} · ${orgQuery.data.role}`}
        actions={
          <Link
            to={`/orgs/${orgSlug}/projects`}
            className="inline-flex h-8 items-center rounded-[8px] bg-accent px-3 text-[13px] font-medium text-accent-foreground"
          >
            New task
          </Link>
        }
      />
      {orgQuery.data.role === 'owner' || orgQuery.data.role === 'admin' ? (
        <OrganizationDashboard orgSlug={orgSlug} />
      ) : null}
      <PersonalDashboard
        orgSlug={orgSlug}
        showStats={orgQuery.data.role !== 'owner' && orgQuery.data.role !== 'admin'}
      />
    </div>
  );
}
