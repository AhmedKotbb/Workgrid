import { useState } from 'react';
import { Link } from 'react-router';
import { trpc } from '../../../lib/trpc';
import { getErrorMessage } from '../../auth/api-error';
import { useProjectList, type ListFilters } from '../hooks/useProjectList';
import { taskStatusLabels, taskStatuses, type TaskStatus } from '../task-status';

const priorities = ['low', 'medium', 'high', 'urgent'] as const;

export function TaskListView({
  orgSlug,
  projectId,
  readOnly,
}: {
  orgSlug: string;
  projectId: string;
  readOnly: boolean;
}) {
  const [filters, setFilters] = useState<ListFilters>({ sortBy: 'createdAt', sortDir: 'desc' });
  const { tasksQuery, changeStatus } = useProjectList(orgSlug, projectId, filters);
  const membersQuery = trpc.project.listMembers.useQuery({ organizationSlug: orgSlug, projectId });
  const labelsQuery = trpc.label.list.useQuery({ organizationSlug: orgSlug, projectId });
  const [error, setError] = useState<string | null>(null);

  function updateFilter<K extends keyof ListFilters>(key: K, value: ListFilters[K] | '') {
    setFilters((current) => ({
      ...current,
      [key]: value === '' ? undefined : value,
    }));
  }

  if (tasksQuery.error) {
    return <p className="text-sm text-red-600">{getErrorMessage(tasksQuery.error)}</p>;
  }

  const tasks = tasksQuery.data ?? [];

  return (
    <div>
      <div className="grid gap-3 md:grid-cols-3">
        <label className="block text-sm font-medium">
          Status
          <select
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            value={filters.status ?? ''}
            onChange={(event) => updateFilter('status', event.target.value as TaskStatus | '')}
          >
            <option value="">All statuses</option>
            {taskStatuses.map((status) => (
              <option key={status} value={status}>
                {taskStatusLabels[status]}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Priority
          <select
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            value={filters.priority ?? ''}
            onChange={(event) =>
              updateFilter('priority', event.target.value as ListFilters['priority'] | '')
            }
          >
            <option value="">All priorities</option>
            {priorities.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Assignee
          <select
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            value={filters.unassigned ? 'unassigned' : (filters.assigneeUserId ?? '')}
            onChange={(event) => {
              const value = event.target.value;
              setFilters((current) => ({
                ...current,
                unassigned: value === 'unassigned' ? true : undefined,
                assigneeUserId: value && value !== 'unassigned' ? value : undefined,
              }));
            }}
          >
            <option value="">All assignees</option>
            <option value="unassigned">Unassigned</option>
            {membersQuery.data?.map((member) => (
              <option key={member.userId} value={member.userId}>
                {member.user.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Label
          <select
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            value={filters.labelId ?? ''}
            onChange={(event) => updateFilter('labelId', event.target.value)}
          >
            <option value="">All labels</option>
            {labelsQuery.data?.map((label) => (
              <option key={label.id} value={label.id}>
                {label.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Due from
          <input
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            type="date"
            value={filters.dueDateFrom ?? ''}
            onChange={(event) => updateFilter('dueDateFrom', event.target.value)}
          />
        </label>
        <label className="block text-sm font-medium">
          Due to
          <input
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            type="date"
            value={filters.dueDateTo ?? ''}
            onChange={(event) => updateFilter('dueDateTo', event.target.value)}
          />
        </label>
        <label className="block text-sm font-medium">
          Sort by
          <select
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            value={filters.sortBy ?? 'createdAt'}
            onChange={(event) =>
              updateFilter('sortBy', event.target.value as ListFilters['sortBy'])
            }
          >
            <option value="createdAt">Created date</option>
            <option value="dueDate">Due date</option>
            <option value="priority">Priority</option>
            <option value="title">Title</option>
          </select>
        </label>
        <label className="block text-sm font-medium">
          Direction
          <select
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            value={filters.sortDir ?? 'desc'}
            onChange={(event) => updateFilter('sortDir', event.target.value as 'asc' | 'desc')}
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </label>
      </div>

      {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

      {tasksQuery.isLoading ? (
        <p className="mt-4">Loading list...</p>
      ) : tasks.length ? (
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="px-3 py-2 font-medium">Title</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Priority</th>
                <th className="px-3 py-2 font-medium">Assignee</th>
                <th className="px-3 py-2 font-medium">Due date</th>
                <th className="px-3 py-2 font-medium">Labels</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id} className="border-b border-slate-100">
                  <td className="px-3 py-3">
                    <Link
                      className="font-medium hover:underline"
                      to={`/orgs/${orgSlug}/projects/${projectId}/tasks/${task.id}`}
                    >
                      {task.title}
                    </Link>
                  </td>
                  <td className="px-3 py-3">
                    <select
                      className="rounded-md border border-slate-300 px-2 py-1"
                      value={task.status}
                      disabled={readOnly}
                      onChange={async (event) => {
                        setError(null);
                        try {
                          await changeStatus(task.id, event.target.value as TaskStatus);
                        } catch (err) {
                          setError(getErrorMessage(err));
                        }
                      }}
                    >
                      {taskStatuses.map((status) => (
                        <option key={status} value={status}>
                          {taskStatusLabels[status]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-3">{task.priority}</td>
                  <td className="px-3 py-3">{task.assignee?.name ?? 'Unassigned'}</td>
                  <td className="px-3 py-3">
                    {task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : '—'}
                  </td>
                  <td className="px-3 py-3">
                    {task.labels.length
                      ? task.labels.map((label) => label.name).join(', ')
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-4 text-slate-600">No tasks match these filters.</p>
      )}
    </div>
  );
}
