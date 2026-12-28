import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Link } from 'react-router';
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
      className={`rounded-md border border-slate-200 bg-white p-3 shadow-sm ${
        isDragging ? 'opacity-60' : ''
      } ${readOnly ? '' : 'cursor-grab'}`}
      {...(readOnly ? {} : listeners)}
      {...(readOnly ? {} : attributes)}
    >
      <div className="flex items-start justify-between gap-2">
        <Link
          to={`/orgs/${orgSlug}/projects/${projectId}/tasks/${task.id}`}
          className="font-medium hover:underline"
          onPointerDown={(event) => event.stopPropagation()}
        >
          {task.title}
        </Link>
        {!readOnly ? (
          <span className="text-xs text-slate-400" aria-hidden="true">
            Drag
          </span>
        ) : null}
      </div>
      <p className="mt-1 text-xs uppercase tracking-wide text-slate-500">{task.priority}</p>
      <label className="mt-2 block text-xs font-medium text-slate-600">
        Status
        <select
          className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1 text-sm"
          value={task.status}
          disabled={readOnly}
          onPointerDown={(event) => event.stopPropagation()}
          onChange={(event) => {
            void onStatusChange(task.id, event.target.value as TaskStatus);
          }}
        >
          {taskStatuses.map((status) => (
            <option key={status} value={status}>
              {taskStatusLabels[status]}
            </option>
          ))}
        </select>
      </label>
    </article>
  );
}
