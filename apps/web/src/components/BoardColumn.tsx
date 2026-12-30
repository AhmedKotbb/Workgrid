import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { StatusChip, type StatusChipValue } from './StatusChip';

export function BoardColumn({
  status,
  count,
  children,
  isOver,
  className,
}: {
  status: StatusChipValue;
  count: number;
  children: ReactNode;
  isOver?: boolean;
  className?: string;
}) {
  return (
    <section
      className={cn(
        'flex min-h-64 min-w-64 flex-1 flex-col rounded-[8px] bg-sidebar p-2',
        isOver && 'bg-hover',
        className,
      )}
    >
      <header className="mb-2 flex items-center justify-between gap-2 px-1">
        <StatusChip status={status} />
        <span className="text-[12px] text-faint">{count}</span>
      </header>
      <div className="flex flex-1 flex-col gap-1.5">{children}</div>
    </section>
  );
}
