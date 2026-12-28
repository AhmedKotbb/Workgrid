import { trpc } from '../../../lib/trpc';
import type { TaskStatus } from '../task-status';

export function useProjectBoard(organizationSlug: string, projectId: string) {
  const tasksQuery = trpc.task.listByProject.useQuery({ organizationSlug, projectId });
  const updateStatus = trpc.task.updateStatus.useMutation();

  async function changeStatus(taskId: string, status: TaskStatus) {
    await updateStatus.mutateAsync({ organizationSlug, taskId, status });
    await tasksQuery.refetch();
  }

  return {
    tasksQuery,
    changeStatus,
    isUpdating: updateStatus.isPending,
  };
}
