import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import { trpc } from '../../lib/trpc';
import { getErrorMessage } from '../auth/api-error';

export function AdminOrganizationPage() {
  const { organizationId = '' } = useParams();
  const organizationQuery = trpc.admin.getOrganization.useQuery({ organizationId });
  const suspend = trpc.admin.suspendOrganization.useMutation();
  const restore = trpc.admin.restoreOrganization.useMutation();
  const [error, setError] = useState<string | null>(null);

  if (organizationQuery.isLoading) {
    return <LoadingState label="Loading organization..." />;
  }

  if (organizationQuery.error || !organizationQuery.data) {
    return <ErrorState message="Organization not found." />;
  }

  const organization = organizationQuery.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title={organization.name}
        description={`${organization.slug} · ${organization.status} · ${organization.plan.name}`}
      />
      <Card>
        <p className="text-muted">
          Created {new Date(organization.createdAt).toISOString().slice(0, 10)} ·{' '}
          {organization.memberCount} members
        </p>
        {error ? (
          <div className="mt-3">
            <ErrorState message={error} />
          </div>
        ) : null}
        <div className="mt-4 flex gap-3">
          {organization.status === 'active' ? (
            <Button
              variant="secondary"
              type="button"
              onClick={async () => {
                setError(null);
                try {
                  await suspend.mutateAsync({ organizationId });
                  await organizationQuery.refetch();
                } catch (err) {
                  setError(getErrorMessage(err));
                }
              }}
            >
              Suspend
            </Button>
          ) : null}
          {organization.status === 'suspended' || organization.status === 'deleted' ? (
            <Button
              variant="secondary"
              type="button"
              onClick={async () => {
                setError(null);
                try {
                  await restore.mutateAsync({ organizationId });
                  await organizationQuery.refetch();
                } catch (err) {
                  setError(getErrorMessage(err));
                }
              }}
            >
              Restore
            </Button>
          ) : null}
        </div>
        <h2 className="mt-6 text-[length:var(--text-section)] font-semibold">Members</h2>
        <div className="mt-3 space-y-2">
          {organization.members.map((member) => (
            <div
              key={member.id}
              className="rounded-[var(--radius-control)] border border-border px-4 py-3"
            >
              <p className="font-semibold">{member.user.name}</p>
              <p className="text-[length:var(--text-chip)] text-muted">
                {member.user.email} · {member.role}
              </p>
            </div>
          ))}
        </div>
        <Link className="mt-6 inline-block font-semibold text-link" to="/admin">
          Back to organizations
        </Link>
      </Card>
    </div>
  );
}
