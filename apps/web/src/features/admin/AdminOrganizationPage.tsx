import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { trpc } from '../../lib/trpc';
import { getErrorMessage } from '../auth/api-error';

export function AdminOrganizationPage() {
  const { organizationId = '' } = useParams();
  const organizationQuery = trpc.admin.getOrganization.useQuery({ organizationId });
  const suspend = trpc.admin.suspendOrganization.useMutation();
  const restore = trpc.admin.restoreOrganization.useMutation();
  const [error, setError] = useState<string | null>(null);

  if (organizationQuery.isLoading) {
    return <p>Loading organization...</p>;
  }

  if (organizationQuery.error || !organizationQuery.data) {
    return <p className="text-red-600">Organization not found.</p>;
  }

  const organization = organizationQuery.data;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold">{organization.name}</h1>
      <p className="mt-2 text-slate-600">
        {organization.slug} · {organization.status} · {organization.plan.name}
      </p>
      <p className="mt-1 text-sm text-slate-500">
        Created {new Date(organization.createdAt).toISOString().slice(0, 10)} · {organization.memberCount}{' '}
        members
      </p>
      {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
      <div className="mt-4 flex gap-3 text-sm">
        {organization.status === 'active' ? (
          <button
            type="button"
            className="underline"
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
          </button>
        ) : null}
        {organization.status === 'suspended' || organization.status === 'deleted' ? (
          <button
            type="button"
            className="underline"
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
          </button>
        ) : null}
      </div>
      <h2 className="mt-6 text-xl font-semibold">Members</h2>
      <div className="mt-3 space-y-2">
        {organization.members.map((member) => (
          <div key={member.id} className="rounded-md border border-slate-200 px-4 py-3">
            <p className="font-medium">{member.user.name}</p>
            <p className="text-sm text-slate-500">
              {member.user.email} · {member.role}
            </p>
          </div>
        ))}
      </div>
      <Link className="mt-6 inline-block text-sm underline" to="/admin">
        Back to organizations
      </Link>
    </section>
  );
}
