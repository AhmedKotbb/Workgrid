import { Link, useParams } from 'react-router';
import { trpc } from '../../lib/trpc';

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
      <Link className="mt-4 inline-block text-sm underline" to={`/orgs/${orgSlug}/settings`}>
        Organization settings
      </Link>
    </section>
  );
}
