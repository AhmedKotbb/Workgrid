import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Link } from 'react-router';
import { PriorityLabel } from '../../../components/PriorityLabel';
import { Select } from '../../../components/Select';
import { taskStatusLabels, taskStatuses, type TaskStatus } from '../task-status';

type BoardTask = {
  id: string;
  title: string;
  status: TaskStatus;
  priority: string;
};

export function KanbanCard({
  task,
  orgSlug,
  projectId,
  readOnly,
  onStatusChange,
}: {
  task: BoardTask;
  orgSlug: string;
  projectId: string;
  readOnly: boolean;
  onStatusChange: (taskId: string, status: TaskStatus) => Promise<void>;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    disabled: readOnly,
    data: { status: task.status },
  });

  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      className={`rounded-[var(--radius-card)] border border-border bg-surface p-3 shadow-[var(--shadow)] ${
        isDragging ? 'opacity-60' : ''
      } ${readOnly ? '' : 'cursor-grab'}`}
      {...(readOnly ? {} : listeners)}
      {...(readOnly ? {} : attributes)}
    >
      <div className="flex items-start justify-between gap-2">
        <Link
          to={`/orgs/${orgSlug}/projects/${projectId}/tasks/${task.id}`}
          className="font-semibold hover:text-link"
          onPointerDown={(event) => event.stopPropagation()}
        >
          {task.title}
        </Link>
        {!readOnly ? (
          <span className="text-[length:var(--text-chip)] text-muted" aria-hidden="true">
            Drag
          </span>
        ) : null}
      </div>
      <div className="mt-1">
        <PriorityLabel priority={task.priority} />
      </div>
      <div onPointerDown={(event) => event.stopPropagation()}>
        <Select
          label="Status"
          value={task.status}
          disabled={readOnly}
          onChange={(event) => {
            void onStatusChange(task.id, event.target.value as TaskStatus);
          }}
        >
          {taskStatuses.map((status) => (
            <option key={status} value={status}>
              {taskStatusLabels[status]}
            </option>
          ))}
        </Select>
      </div>
    </article>
  );
}
