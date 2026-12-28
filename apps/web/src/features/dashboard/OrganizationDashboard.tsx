import { trpc } from '../../lib/trpc';
import { getErrorMessage } from '../auth/api-error';

export function OrganizationDashboard({ orgSlug }: { orgSlug: string }) {
  const dashboardQuery = trpc.dashboard.organization.useQuery({ organizationSlug: orgSlug });

  if (dashboardQuery.isLoading) {
    return <p className="mt-6">Loading organization dashboard...</p>;
  }

  if (dashboardQuery.error || !dashboardQuery.data) {
    return <p className="mt-6 text-sm text-red-600">{getErrorMessage(dashboardQuery.error)}</p>;
  }

  const { projectCounts, taskCounts, memberCount } = dashboardQuery.data;

  return (
    <section className="mt-6 rounded-lg border border-slate-200 p-4">
      <h2 className="text-lg font-semibold">Organization dashboard</h2>
      <p className="mt-2 text-sm text-slate-600">Members: {memberCount}</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div>
          <h3 className="font-medium">Projects by status</h3>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            {Object.entries(projectCounts).map(([status, count]) => (
              <li key={status}>
                {status}: {count}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-medium">Tasks by status</h3>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            {Object.entries(taskCounts).map(([status, count]) => (
              <li key={status}>
                {status}: {count}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
