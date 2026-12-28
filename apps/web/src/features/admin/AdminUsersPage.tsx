import { Link } from 'react-router';
import { Card } from '../../components/Card';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import { trpc } from '../../lib/trpc';
import { getErrorMessage } from '../auth/api-error';

export function AdminUsersPage() {
  const usersQuery = trpc.admin.listUsers.useQuery();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        actions={
          <Link className="font-semibold text-link" to="/admin">
            Organizations
          </Link>
        }
      />
      <Card>
        {usersQuery.isLoading ? <LoadingState label="Loading users..." /> : null}
        {usersQuery.error ? <ErrorState message={getErrorMessage(usersQuery.error)} /> : null}
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left">
            <thead>
              <tr className="border-b border-border text-muted">
                <th className="px-3 py-2 font-semibold">Name</th>
                <th className="px-3 py-2 font-semibold">Email</th>
                <th className="px-3 py-2 font-semibold">Verified</th>
                <th className="px-3 py-2 font-semibold">Organizations</th>
              </tr>
            </thead>
            <tbody>
              {usersQuery.data?.map((user) => (
                <tr key={user.id} className="border-b border-border">
                  <td className="px-3 py-3">
                    <Link className="font-semibold text-link" to={`/admin/users/${user.id}`}>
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
      </Card>
    </div>
  );
}
