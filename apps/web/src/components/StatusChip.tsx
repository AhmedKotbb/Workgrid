import { cn } from '../lib/cn';

export type StatusChipValue = 'todo' | 'in_progress' | 'in_review' | 'done';

const statusMeta: Record<StatusChipValue, { label: string; colorClass: string }> = {
  todo: { label: 'Todo', colorClass: 'bg-status-todo' },
  in_progress: { label: 'In Progress', colorClass: 'bg-status-in-progress' },
  in_review: { label: 'In Review', colorClass: 'bg-status-review' },
  done: { label: 'Done', colorClass: 'bg-status-done' },
};

export function StatusChip({ status, className }: { status: StatusChipValue; className?: string }) {
  const meta = statusMeta[status];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-[12px] font-medium text-muted',
        className,
      )}
    >
      <span className={cn('size-2 rounded-full', meta.colorClass)} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
