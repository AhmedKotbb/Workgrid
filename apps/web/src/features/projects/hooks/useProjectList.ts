import { trpc } from '../../../lib/trpc';
import type { TaskStatus } from '../task-status';

export type ListFilters = {
  status?: TaskStatus;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  assigneeUserId?: string;
  unassigned?: boolean;
  labelId?: string;
  dueDateFrom?: string;
  dueDateTo?: string;
  sortBy?: 'dueDate' | 'priority' | 'createdAt' | 'title';
  sortDir?: 'asc' | 'desc';
};

export function useProjectList(organizationSlug: string, projectId: string, filters: ListFilters) {
  const tasksQuery = trpc.task.listByProject.useQuery(
    {
      organizationSlug,
      projectId,
      ...filters,
      dueDateFrom: filters.dueDateFrom ? new Date(filters.dueDateFrom) : undefined,
      dueDateTo: filters.dueDateTo ? new Date(filters.dueDateTo) : undefined,
    },
    { placeholderData: (previous) => previous },
  );
  const updateStatus = trpc.task.updateStatus.useMutation();

  async function changeStatus(taskId: string, status: TaskStatus) {
    await updateStatus.mutateAsync({ organizationSlug, taskId, status });
    await tasksQuery.refetch();
  }

  return { tasksQuery, changeStatus };
}
