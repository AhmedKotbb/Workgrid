import { Link } from 'react-router';
import { trpc } from '../../lib/trpc';
import { getErrorMessage } from '../auth/api-error';

export function AdminHomePage() {
  const organizationsQuery = trpc.admin.listOrganizations.useQuery();

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Super Admin</h1>
        <Link className="text-sm underline" to="/admin/users">
          Users
        </Link>
      </div>
      <h2 className="mt-6 text-xl font-semibold">Organizations</h2>
      {organizationsQuery.isLoading ? <p className="mt-3">Loading organizations...</p> : null}
      {organizationsQuery.error ? (
        <p className="mt-3 text-sm text-red-600">{getErrorMessage(organizationsQuery.error)}</p>
      ) : null}
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="px-3 py-2 font-medium">Name</th>
              <th className="px-3 py-2 font-medium">Status</th>
              <th className="px-3 py-2 font-medium">Plan</th>
              <th className="px-3 py-2 font-medium">Members</th>
            </tr>
          </thead>
          <tbody>
            {organizationsQuery.data?.map((organization) => (
              <tr key={organization.id} className="border-b border-slate-100">
                <td className="px-3 py-3">
                  <Link className="font-medium underline" to={`/admin/organizations/${organization.id}`}>
                    {organization.name}
                  </Link>
                </td>
                <td className="px-3 py-3">{organization.status}</td>
                <td className="px-3 py-3">{organization.plan.name}</td>
                <td className="px-3 py-3">{organization.memberCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
