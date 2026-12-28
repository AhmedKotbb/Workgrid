import { Link } from 'react-router';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { TaskRow } from '../../components/TaskRow';
import type { StatusChipValue } from '../../components/StatusChip';
import { trpc } from '../../lib/trpc';
import { useAuth } from '../auth/AuthProvider';
import { getErrorMessage } from '../auth/api-error';

function formatDueDate(value: Date | string | null) {
  return value ? new Date(value).toISOString().slice(0, 10) : null;
}

export function PersonalDashboard({
  orgSlug,
  showStats = true,
}: {
  orgSlug: string;
  showStats?: boolean;
}) {
  const { user } = useAuth();
  const dashboardQuery = trpc.dashboard.personal.useQuery({ organizationSlug: orgSlug });

  if (dashboardQuery.isLoading) {
    return <LoadingState label="Loading dashboard..." />;
  }

  if (dashboardQuery.error || !dashboardQuery.data) {
    return <ErrorState message={getErrorMessage(dashboardQuery.error)} />;
  }

  const dashboard = dashboardQuery.data;
  const assigned = dashboard.assignedOpenTasks;
  const inProgress = assigned.filter((task) => task.status === 'in_progress').length;
  const inReview = assigned.filter((task) => task.status === 'in_review').length;

  return (
    <div className="space-y-6">
      {showStats ? (
        <div className="grid gap-4 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-4">
          <StatCard label="Open tasks" value={assigned.length} />
          <StatCard label="In progress" value={inProgress} />
          <StatCard label="In review" value={inReview} />
          <StatCard label="Overdue" value={dashboard.overdueTasks.length} />
        </div>
      ) : null}

      <DashboardTaskCard
        title="Assigned open tasks"
        orgSlug={orgSlug}
        tasks={assigned}
        empty="You have no assigned open tasks."
        assigneeName={user?.name}
      />
      <DashboardTaskCard
        title="Overdue tasks"
        orgSlug={orgSlug}
        tasks={dashboard.overdueTasks}
        empty="You have no overdue tasks."
        assigneeName={user?.name}
      />
      <DashboardTaskCard
        title="Due soon"
        orgSlug={orgSlug}
        tasks={dashboard.upcomingTasks}
        empty="You have no tasks due in the next 7 days."
        assigneeName={user?.name}
      />

      <Card>
        <h2 className="text-[length:var(--text-section)] font-semibold">Projects</h2>
        <div className="mt-3 space-y-2">
          {dashboard.projects.length ? (
            dashboard.projects.map((project) => (
              <Link
                key={project.id}
                to={`/orgs/${orgSlug}/projects/${project.id}`}
                className="flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-control)] border border-border px-3 hover:bg-accent-soft"
              >
                {project.name}
              </Link>
            ))
          ) : (
            <EmptyState title="You have no accessible projects." />
          )}
        </div>
      </Card>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <p className="whitespace-nowrap text-muted">{label}</p>
      <p className="mt-2 text-[length:var(--text-page)] font-extrabold">{value}</p>
    </Card>
  );
}

function DashboardTaskCard({
  title,
  orgSlug,
  tasks,
  empty,
  assigneeName,
}: {
  title: string;
  orgSlug: string;
  tasks: Array<{
    id: string;
    title: string;
    projectId: string;
    projectName: string;
    dueDate: Date | string | null;
    status: StatusChipValue;
    priority: string;
  }>;
  empty: string;
  assigneeName?: string;
}) {
  return (
    <Card>
      <h2 className="text-[length:var(--text-section)] font-semibold">{title}</h2>
      <div className="mt-3">
        {tasks.length ? (
          tasks.map((task) => (
            <TaskRow
              key={task.id}
              to={`/orgs/${orgSlug}/projects/${task.projectId}/tasks/${task.id}`}
              title={task.title}
              status={task.status}
              priority={task.priority}
              assigneeName={assigneeName}
              dueLabel={formatDueDate(task.dueDate)}
              meta={task.projectName}
            />
          ))
        ) : (
          <EmptyState title={empty} />
        )}
      </div>
    </Card>
  );
}
