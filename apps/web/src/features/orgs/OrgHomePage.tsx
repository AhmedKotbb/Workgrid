import { Link, useParams } from 'react-router';
import { trpc } from '../../lib/trpc';
import { OrganizationDashboard } from '../dashboard/OrganizationDashboard';
import { PersonalDashboard } from '../dashboard/PersonalDashboard';

export function OrgHomePage() {
  const { orgSlug = '' } = useParams();
  const orgQuery = trpc.organization.get.useQuery({ organizationSlug: orgSlug });

  if (orgQuery.isLoading) {
    return <p>Loading organization...</p>;
  }

  if (orgQuery.error || !orgQuery.data) {
    return <p className="text-red-600">Organization not found.</p>;
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold">{orgQuery.data.name}</h1>
      <p className="mt-2 text-slate-600">Role: {orgQuery.data.role}</p>
      <div className="mt-4 flex gap-4 text-sm">
        <Link className="underline" to={`/orgs/${orgSlug}/settings`}>
          Organization settings
        </Link>
        <Link className="underline" to={`/orgs/${orgSlug}/billing`}>
          Plan and usage
        </Link>
        <Link className="underline" to={`/orgs/${orgSlug}/projects`}>
          Projects
        </Link>
        <Link className="underline" to={`/orgs/${orgSlug}/teams`}>
          Teams
        </Link>
        <Link className="underline" to={`/orgs/${orgSlug}/notifications`}>
          Notifications
        </Link>
      </div>
      <PersonalDashboard orgSlug={orgSlug} />
      {orgQuery.data.role === 'owner' || orgQuery.data.role === 'admin' ? (
        <OrganizationDashboard orgSlug={orgSlug} />
      ) : null}
    </section>
  );
}
