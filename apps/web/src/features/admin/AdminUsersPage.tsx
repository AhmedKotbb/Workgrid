import { Link } from 'react-router';
import { trpc } from '../../lib/trpc';
import { getErrorMessage } from '../auth/api-error';

export function AdminUsersPage() {
  const usersQuery = trpc.admin.listUsers.useQuery();

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Users</h1>
        <Link className="text-sm underline" to="/admin">
          Organizations
        </Link>
      </div>
      {usersQuery.isLoading ? <p className="mt-3">Loading users...</p> : null}
      {usersQuery.error ? (
        <p className="mt-3 text-sm text-red-600">{getErrorMessage(usersQuery.error)}</p>
      ) : null}
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="px-3 py-2 font-medium">Name</th>
              <th className="px-3 py-2 font-medium">Email</th>
              <th className="px-3 py-2 font-medium">Verified</th>
              <th className="px-3 py-2 font-medium">Organizations</th>
            </tr>
          </thead>
          <tbody>
            {usersQuery.data?.map((user) => (
              <tr key={user.id} className="border-b border-slate-100">
                <td className="px-3 py-3">
                  <Link className="font-medium underline" to={`/admin/users/${user.id}`}>
                    {user.name}
                  </Link>
                </td>
                <td className="px-3 py-3">{user.email}</td>
                <td className="px-3 py-3">{user.emailVerifiedAt ? 'Verified' : 'Unverified'}</td>
                <td className="px-3 py-3">{user.organizationCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
