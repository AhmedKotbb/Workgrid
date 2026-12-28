import { useDroppable } from '@dnd-kit/core';
import type { ReactNode } from 'react';
import { taskStatusLabels, type TaskStatus } from '../task-status';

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
    <section
      ref={setNodeRef}
      className={`flex min-h-64 min-w-56 flex-1 flex-col rounded-lg border p-3 ${
        isOver ? 'border-slate-400 bg-slate-100' : 'border-slate-200 bg-slate-50'
      }`}
    >
      <header className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold">{taskStatusLabels[status]}</h3>
        <span className="text-xs text-slate-500">{count}</span>
      </header>
      <div className="flex flex-1 flex-col gap-2">{children}</div>
    </section>
  );
}
