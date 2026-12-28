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
        'flex min-h-64 min-w-56 flex-1 flex-col rounded-[var(--radius-card)] border border-border bg-background p-3',
        isOver && 'bg-accent-soft',
        className,
      )}
    >
      <header className="mb-3 flex items-center justify-between gap-2">
        <StatusChip status={status} />
        <span className="text-[length:var(--text-chip)] text-muted">{count}</span>
      </header>
      <div className="flex flex-1 flex-col gap-2">{children}</div>
    </section>
  );
}
