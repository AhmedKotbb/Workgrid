import { useDroppable } from '@dnd-kit/core';
import type { ReactNode } from 'react';
import { BoardColumn } from '../../../components/BoardColumn';
import type { TaskStatus } from '../task-status';

export function KanbanColumn({
  status,
  count,
  children,
}: {
  status: TaskStatus;
  count: number;
  children: ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div ref={setNodeRef} className="flex min-w-56 flex-1">
      <BoardColumn status={status} count={count} isOver={isOver} className="w-full">
        {children}
      </BoardColumn>
    </div>
  );
}
