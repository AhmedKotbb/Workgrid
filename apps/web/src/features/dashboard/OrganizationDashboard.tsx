import { Card } from '../../components/Card';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { ProgressBar } from '../../components/ProgressBar';
import { trpc } from '../../lib/trpc';
import { getErrorMessage } from '../auth/api-error';

export function OrganizationDashboard({ orgSlug }: { orgSlug: string }) {
  const dashboardQuery = trpc.dashboard.organization.useQuery({ organizationSlug: orgSlug });

  if (dashboardQuery.isLoading) {
    return <LoadingState label="Loading organization dashboard..." />;
  }

  if (dashboardQuery.error || !dashboardQuery.data) {
    return <ErrorState message={getErrorMessage(dashboardQuery.error)} />;
  }

  const { projectCounts, taskCounts, memberCount } = dashboardQuery.data;
  const totalTasks = Object.values(taskCounts).reduce((sum, count) => sum + count, 0);
  const openTasks = taskCounts.todo + taskCounts.in_progress + taskCounts.in_review;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-4">
        <Card>
          <p className="whitespace-nowrap text-muted">Open tasks</p>
          <p className="mt-2 text-[length:var(--text-page)] font-extrabold">{openTasks}</p>
        </Card>
        <Card>
          <p className="whitespace-nowrap text-muted">In progress</p>
          <p className="mt-2 text-[length:var(--text-page)] font-extrabold">
            {taskCounts.in_progress}
          </p>
        </Card>
        <Card>
          <p className="whitespace-nowrap text-muted">In review</p>
          <p className="mt-2 text-[length:var(--text-page)] font-extrabold">
            {taskCounts.in_review}
          </p>
        </Card>
        <Card>
          <p className="whitespace-nowrap text-muted">Done</p>
          <p className="mt-2 text-[length:var(--text-page)] font-extrabold">{taskCounts.done}</p>
        </Card>
      </div>

      <Card>
        <h2 className="text-[length:var(--text-section)] font-semibold">Task progress</h2>
        <div className="mt-4">
          <ProgressBar
            value={taskCounts.done}
            max={totalTasks}
            label="Organization task progress"
          />
        </div>
        <p className="mt-3 text-muted">
          {taskCounts.done} of {totalTasks} tasks done
        </p>
      </Card>

      <Card>
        <h2 className="text-[length:var(--text-section)] font-semibold">Organization dashboard</h2>
        <p className="mt-2 text-muted">Members: {memberCount}</p>
        <div className="mt-4 grid gap-4 min-[700px]:grid-cols-2">
          <div>
            <h3 className="font-semibold">Projects by status</h3>
            <ul className="mt-2 space-y-1 text-muted">
              {Object.entries(projectCounts).map(([status, count]) => (
                <li key={status}>
                  {status}: {count}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold">Tasks by status</h3>
            <ul className="mt-2 space-y-1 text-muted">
              {Object.entries(taskCounts).map(([status, count]) => (
                <li key={status}>
                  {status}: {count}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
