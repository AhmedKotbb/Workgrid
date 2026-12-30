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
      className={`rounded-[8px] border border-border bg-raised p-2.5 ${
        isDragging ? 'opacity-60' : ''
      } ${readOnly ? '' : 'cursor-grab'}`}
      {...(readOnly ? {} : listeners)}
      {...(readOnly ? {} : attributes)}
    >
      <Link
        to={`/orgs/${orgSlug}/projects/${projectId}/tasks/${task.id}`}
        className="text-[13px] font-medium hover:text-link"
        onPointerDown={(event) => event.stopPropagation()}
      >
        {task.title}
      </Link>
      <div className="mt-2">
        <PriorityLabel priority={task.priority} />
      </div>
      <div className="mt-2" onPointerDown={(event) => event.stopPropagation()}>
        <Select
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
