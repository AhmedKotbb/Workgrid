import { Link, useParams } from 'react-router';
import { Card } from '../../components/Card';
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
    <div className="space-y-6">
      <PageHeader
        title="Home"
        description={`${orgQuery.data.name} · Role: ${orgQuery.data.role}`}
        actions={
          <Link
            to={`/orgs/${orgSlug}/projects`}
            className="inline-flex min-h-[var(--touch-min)] items-center justify-center rounded-[var(--radius-control)] bg-accent px-4 font-semibold text-accent-foreground"
          >
            New task
          </Link>
        }
      />
      <Card>
        <div className="flex flex-wrap gap-4 text-[length:var(--text-body)]">
          <Link className="font-semibold text-link" to={`/orgs/${orgSlug}/settings`}>
            Organization settings
          </Link>
          <Link className="font-semibold text-link" to={`/orgs/${orgSlug}/billing`}>
            Plan and usage
          </Link>
          <Link className="font-semibold text-link" to={`/orgs/${orgSlug}/projects`}>
            Projects
          </Link>
          <Link className="font-semibold text-link" to={`/orgs/${orgSlug}/teams`}>
            Teams
          </Link>
          <Link className="font-semibold text-link" to={`/orgs/${orgSlug}/notifications`}>
            Notifications
          </Link>
        </div>
      </Card>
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
