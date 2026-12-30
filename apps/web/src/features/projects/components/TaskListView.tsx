import { useState } from 'react';
import { Link } from 'react-router';
import { EmptyState } from '../../../components/EmptyState';
import { ErrorState } from '../../../components/ErrorState';
import { Input } from '../../../components/Input';
import { LoadingState } from '../../../components/LoadingState';
import { PriorityLabel } from '../../../components/PriorityLabel';
import { Select } from '../../../components/Select';
import { StatusChip } from '../../../components/StatusChip';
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
    return <ErrorState message={getErrorMessage(tasksQuery.error)} />;
  }

  const tasks = tasksQuery.data ?? [];

  return (
    <div>
      <div className="grid gap-3 min-[700px]:grid-cols-3">
        <Select
          label="Status"
          value={filters.status ?? ''}
          onChange={(event) => updateFilter('status', event.target.value as TaskStatus | '')}
        >
          <option value="">All statuses</option>
          {taskStatuses.map((status) => (
            <option key={status} value={status}>
              {taskStatusLabels[status]}
            </option>
          ))}
        </Select>
        <Select
          label="Priority"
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
        </Select>
        <Select
          label="Assignee"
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
        </Select>
        <Select
          label="Label"
          value={filters.labelId ?? ''}
          onChange={(event) => updateFilter('labelId', event.target.value)}
        >
          <option value="">All labels</option>
          {labelsQuery.data?.map((label) => (
            <option key={label.id} value={label.id}>
              {label.name}
            </option>
          ))}
        </Select>
        <Input
          label="Due from"
          type="date"
          value={filters.dueDateFrom ?? ''}
          onChange={(event) => updateFilter('dueDateFrom', event.target.value)}
        />
        <Input
          label="Due to"
          type="date"
          value={filters.dueDateTo ?? ''}
          onChange={(event) => updateFilter('dueDateTo', event.target.value)}
        />
        <Select
          label="Sort by"
          value={filters.sortBy ?? 'createdAt'}
          onChange={(event) => updateFilter('sortBy', event.target.value as ListFilters['sortBy'])}
        >
          <option value="createdAt">Created date</option>
          <option value="dueDate">Due date</option>
          <option value="priority">Priority</option>
          <option value="title">Title</option>
        </Select>
        <Select
          label="Direction"
          value={filters.sortDir ?? 'desc'}
          onChange={(event) => updateFilter('sortDir', event.target.value as 'asc' | 'desc')}
        >
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </Select>
      </div>

      {error ? (
        <div className="mt-3">
          <ErrorState message={error} />
        </div>
      ) : null}

      {tasksQuery.isLoading ? (
        <div className="mt-4">
          <LoadingState label="Loading list..." />
        </div>
      ) : tasks.length ? (
        <div className="mt-4 space-y-4">
          {taskStatuses.map((status) => {
            const grouped = tasks.filter((task) => task.status === status);
            if (!grouped.length) {
              return null;
            }
            return (
              <section key={status} className="overflow-hidden rounded-[8px] border border-border">
                <div className="border-b border-border bg-sidebar px-3 py-2">
                  <StatusChip status={status} />
                </div>
                <div>
                  {grouped.map((task) => (
                    <div
                      key={task.id}
                      className="flex min-h-9 flex-wrap items-center gap-3 border-b border-border px-3 py-1.5 last:border-b-0 hover:bg-hover"
                    >
                      <Link
                        className="min-w-0 flex-1 text-[13px] font-medium hover:text-link"
                        to={`/orgs/${orgSlug}/projects/${projectId}/tasks/${task.id}`}
                      >
                        {task.title}
                      </Link>
                      <div>
                        <Select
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
                          {taskStatuses.map((value) => (
                            <option key={value} value={value}>
                              {taskStatusLabels[value]}
                            </option>
                          ))}
                        </Select>
                      </div>
                      <span className="hidden min-[700px]:inline">
                        <PriorityLabel priority={task.priority} />
                      </span>
                      <span className="hidden text-muted min-[700px]:inline">
                        {task.assignee?.name ?? 'Unassigned'}
                      </span>
                      <span className="hidden text-[length:var(--text-chip)] text-muted min-[700px]:inline">
                        {task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : '—'}
                      </span>
                      <span className="hidden text-[length:var(--text-chip)] text-muted min-[700px]:inline">
                        {task.labels.length
                          ? task.labels.map((label) => label.name).join(', ')
                          : '—'}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="mt-4">
          <EmptyState title="No tasks match these filters." />
        </div>
      )}
    </div>
  );
}
