import { Link } from 'react-router';
import { Card } from '../../components/Card';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import { trpc } from '../../lib/trpc';
import { getErrorMessage } from '../auth/api-error';

export function AdminHomePage() {
  const organizationsQuery = trpc.admin.listOrganizations.useQuery();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Super Admin"
        actions={
          <Link className="font-semibold text-link" to="/admin/users">
            Users
          </Link>
        }
      />
      <Card>
        <h2 className="text-[length:var(--text-section)] font-semibold">Organizations</h2>
        {organizationsQuery.isLoading ? <LoadingState label="Loading organizations..." /> : null}
        {organizationsQuery.error ? (
          <ErrorState message={getErrorMessage(organizationsQuery.error)} />
        ) : null}
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left">
            <thead>
              <tr className="border-b border-border text-muted">
                <th className="px-3 py-2 font-semibold">Name</th>
                <th className="px-3 py-2 font-semibold">Status</th>
                <th className="px-3 py-2 font-semibold">Plan</th>
                <th className="px-3 py-2 font-semibold">Members</th>
              </tr>
            </thead>
            <tbody>
              {organizationsQuery.data?.map((organization) => (
                <tr key={organization.id} className="border-b border-border">
                  <td className="px-3 py-3">
                    <Link
                      className="font-semibold text-link"
                      to={`/admin/organizations/${organization.id}`}
                    >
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
      </Card>
    </div>
  );
}
