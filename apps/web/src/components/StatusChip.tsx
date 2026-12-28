import { cn } from '../lib/cn';

export type StatusChipValue = 'todo' | 'in_progress' | 'in_review' | 'done';

const statusMeta: Record<StatusChipValue, { label: string; colorClass: string }> = {
  todo: { label: 'To do', colorClass: 'bg-status-todo' },
  in_progress: { label: 'In progress', colorClass: 'bg-status-in-progress' },
  in_review: { label: 'Review', colorClass: 'bg-status-review' },
  done: { label: 'Done', colorClass: 'bg-status-done' },
};

export function StatusChip({
  status,
  className,
}: {
  status: StatusChipValue;
  className?: string;
}) {
  const meta = statusMeta[status];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 text-[length:var(--text-chip)] font-semibold text-muted',
        className,
      )}
    >
      <span className={cn('size-2 rounded-full', meta.colorClass)} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
