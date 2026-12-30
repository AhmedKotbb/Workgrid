import { Link, useParams } from 'react-router';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import { trpc } from '../../lib/trpc';

export function AdminUserPage() {
  const { userId = '' } = useParams();
  const userQuery = trpc.admin.getUser.useQuery({ userId });

  if (userQuery.isLoading) {
    return <LoadingState label="Loading user..." />;
  }

  if (userQuery.error || !userQuery.data) {
    return <ErrorState message="User not found." />;
  }

  const user = userQuery.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title={user.name}
        description={`${user.email} · ${user.emailVerifiedAt ? 'Verified' : 'Unverified'} · ${user.organizationCount} organizations`}
      />
      <Card>
        <h2 className="text-[length:var(--text-section)] font-semibold">Memberships</h2>
        <div className="mt-3 space-y-2">
          {user.memberships.length ? (
            user.memberships.map((membership) => (
              <div
                key={membership.id}
                className="rounded-[var(--radius-control)] border border-border px-4 py-3"
              >
                <p className="font-semibold">{membership.organization.name}</p>
                <p className="text-[length:var(--text-chip)] text-muted">
                  {membership.role} · {membership.organization.status}
                </p>
              </div>
            ))
          ) : (
            <EmptyState title="This user has no organization memberships." />
          )}
        </div>
        <Link className="mt-6 inline-block font-semibold text-link" to="/admin/users">
          Back to users
        </Link>
      </Card>
    </div>
  );
}
