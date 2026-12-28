import { Link } from 'react-router';
import { trpc } from '../../lib/trpc';
import { getErrorMessage } from '../auth/api-error';

export function PersonalDashboard({ orgSlug }: { orgSlug: string }) {
  const dashboardQuery = trpc.dashboard.personal.useQuery({ organizationSlug: orgSlug });

  if (dashboardQuery.isLoading) {
    return <p>Loading dashboard...</p>;
  }

  if (dashboardQuery.error || !dashboardQuery.data) {
    return <p className="text-sm text-red-600">{getErrorMessage(dashboardQuery.error)}</p>;
  }

  const dashboard = dashboardQuery.data;

  return (
    <div className="mt-6 grid gap-4 md:grid-cols-2">
      <DashboardTaskCard
        title="Assigned open tasks"
        orgSlug={orgSlug}
        tasks={dashboard.assignedOpenTasks}
        empty="You have no assigned open tasks."
      />
      <DashboardTaskCard
        title="Overdue tasks"
        orgSlug={orgSlug}
        tasks={dashboard.overdueTasks}
        empty="You have no overdue tasks."
      />
      <DashboardTaskCard
        title="Due in the next 7 days"
        orgSlug={orgSlug}
        tasks={dashboard.upcomingTasks}
        empty="You have no tasks due in the next 7 days."
      />
      <section className="rounded-lg border border-slate-200 p-4">
        <h2 className="text-lg font-semibold">Projects</h2>
        <div className="mt-3 space-y-2">
          {dashboard.projects.length ? (
            dashboard.projects.map((project) => (
              <Link
                key={project.id}
                to={`/orgs/${orgSlug}/projects/${project.id}`}
                className="block rounded-md border border-slate-200 px-3 py-2 hover:bg-slate-50"
              >
                {project.name}
              </Link>
            ))
          ) : (
            <p className="text-sm text-slate-600">You have no accessible projects.</p>
          )}
        </div>
      </section>
    </div>
  );
}

function DashboardTaskCard({
  title,
  orgSlug,
  tasks,
  empty,
}: {
  title: string;
  orgSlug: string;
  tasks: Array<{ id: string; title: string; projectId: string; projectName: string; dueDate: Date | string | null }>;
  empty: string;
}) {
  return (
    <section className="rounded-lg border border-slate-200 p-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-3 space-y-2">
        {tasks.length ? (
          tasks.map((task) => (
            <Link
              key={task.id}
              to={`/orgs/${orgSlug}/projects/${task.projectId}/tasks/${task.id}`}
              className="block rounded-md border border-slate-200 px-3 py-2 hover:bg-slate-50"
            >
              <p className="font-medium">{task.title}</p>
              <p className="text-sm text-slate-500">
                {task.projectName}
                {task.dueDate ? ` · ${new Date(task.dueDate).toISOString().slice(0, 10)}` : ''}
              </p>
            </Link>
          ))
        ) : (
          <p className="text-sm text-slate-600">{empty}</p>
        )}
      </div>
    </section>
  );
}
