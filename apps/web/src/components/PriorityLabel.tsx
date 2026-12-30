import { cn } from '../lib/cn';

const labels: Record<string, string> = {
  low: 'Low',
  medium: 'Normal',
  high: 'High',
  urgent: 'Urgent',
};

const bars: Record<string, number> = {
  low: 1,
  medium: 2,
  high: 3,
  urgent: 4,
};

export function PriorityLabel({ priority, className }: { priority: string; className?: string }) {
  const filled = bars[priority] ?? 0;

  return (
    <span
      className={cn('inline-flex items-center gap-1.5 text-[12px] font-medium text-muted', className)}
      title={labels[priority] ?? priority}
    >
      <span className="inline-flex items-end gap-px" aria-hidden="true">
        {[1, 2, 3, 4].map((level) => (
          <span
            key={level}
            className={cn(
              'w-[3px] rounded-[1px]',
              level === 1 && 'h-1.5',
              level === 2 && 'h-2',
              level === 3 && 'h-2.5',
              level === 4 && 'h-3',
              level <= filled ? 'bg-muted' : 'bg-border-strong',
              priority === 'urgent' && level <= filled && 'bg-danger',
            )}
          />
        ))}
      </span>
      {labels[priority] ?? priority}
    </span>
  );
}
