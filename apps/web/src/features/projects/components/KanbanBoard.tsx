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
import { EmptyState } from '../../../components/EmptyState';
import { ErrorState } from '../../../components/ErrorState';
import { LoadingState } from '../../../components/LoadingState';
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
    return <LoadingState label="Loading board..." />;
  }

  if (tasksQuery.error) {
    return <ErrorState message={getErrorMessage(tasksQuery.error)} />;
  }

  const tasks = tasksQuery.data ?? [];

  return (
    <div>
      {error ? (
        <div className="mb-3">
          <ErrorState message={error} />
        </div>
      ) : null}
      {readOnly ? <p className="mb-3 text-warning">This archived board is read-only.</p> : null}
      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={onDragEnd}>
        <div className="flex flex-col gap-3 min-[700px]:flex-row min-[700px]:overflow-x-auto min-[700px]:pb-2">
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
                  <EmptyState title="No tasks" />
                )}
              </KanbanColumn>
            );
          })}
        </div>
      </DndContext>
    </div>
  );
}
