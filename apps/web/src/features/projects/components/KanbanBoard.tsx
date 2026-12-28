import {
  DndContext,
  MouseSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { useState } from 'react';
import { getErrorMessage } from '../../auth/api-error';
import { useProjectBoard } from '../hooks/useProjectBoard';
import { taskStatuses, type TaskStatus } from '../task-status';
import { KanbanCard } from './KanbanCard';
import { KanbanColumn } from './KanbanColumn';

export function KanbanBoard({
  orgSlug,
  projectId,
  readOnly,
}: {
  orgSlug: string;
  projectId: string;
  readOnly: boolean;
}) {
  const { tasksQuery, changeStatus } = useProjectBoard(orgSlug, projectId);
  const [error, setError] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
  );

  async function onStatusChange(taskId: string, status: TaskStatus) {
    setError(null);
    try {
      await changeStatus(taskId, status);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function onDragEnd(event: DragEndEvent) {
    if (readOnly || !event.over) {
      return;
    }

    const taskId = String(event.active.id);
    const nextStatus = String(event.over.id) as TaskStatus;
    const task = tasksQuery.data?.find((item) => item.id === taskId);
    if (!task || !taskStatuses.includes(nextStatus) || task.status === nextStatus) {
      return;
    }

    await onStatusChange(taskId, nextStatus);
  }

  if (tasksQuery.isLoading) {
    return <p>Loading board...</p>;
  }

  if (tasksQuery.error) {
    return <p className="text-sm text-red-600">{getErrorMessage(tasksQuery.error)}</p>;
  }

  const tasks = tasksQuery.data ?? [];

  return (
    <div>
      {error ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}
      {readOnly ? (
        <p className="mb-3 text-sm text-amber-800">This archived board is read-only.</p>
      ) : null}
      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={onDragEnd}>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {taskStatuses.map((status) => {
            const columnTasks = tasks.filter((task) => task.status === status);
            return (
              <KanbanColumn key={status} status={status} count={columnTasks.length}>
                {columnTasks.length ? (
                  columnTasks.map((task) => (
                    <KanbanCard
                      key={task.id}
                      task={task}
                      orgSlug={orgSlug}
                      projectId={projectId}
                      readOnly={readOnly}
                      onStatusChange={onStatusChange}
                    />
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No tasks</p>
                )}
              </KanbanColumn>
            );
          })}
        </div>
      </DndContext>
    </div>
  );
}
