import { Link, useParams } from 'react-router';
import { trpc } from '../../lib/trpc';

export function AdminUserPage() {
  const { userId = '' } = useParams();
  const userQuery = trpc.admin.getUser.useQuery({ userId });

  if (userQuery.isLoading) {
    return <p>Loading user...</p>;
  }

  if (userQuery.error || !userQuery.data) {
    return <p className="text-red-600">User not found.</p>;
  }

  const user = userQuery.data;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold">{user.name}</h1>
      <p className="mt-2 text-slate-600">{user.email}</p>
      <p className="mt-1 text-sm text-slate-500">
        {user.emailVerifiedAt ? 'Verified' : 'Unverified'} · {user.organizationCount} organizations
      </p>
      <h2 className="mt-6 text-xl font-semibold">Memberships</h2>
      <div className="mt-3 space-y-2">
        {user.memberships.length ? (
          user.memberships.map((membership) => (
            <div key={membership.id} className="rounded-md border border-slate-200 px-4 py-3">
              <p className="font-medium">{membership.organization.name}</p>
              <p className="text-sm text-slate-500">
                {membership.role} · {membership.organization.status}
              </p>
            </div>
          ))
        ) : (
          <p className="text-slate-600">This user has no organization memberships.</p>
        )}
      </div>
      <Link className="mt-6 inline-block text-sm underline" to="/admin/users">
        Back to users
      </Link>
    </section>
  );
}
