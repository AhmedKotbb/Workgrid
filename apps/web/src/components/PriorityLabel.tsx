import { cn } from '../lib/cn';

const labels: Record<string, string> = {
  low: 'Low',
  medium: 'Normal',
  high: 'High',
  urgent: 'Urgent',
};

export function PriorityLabel({
  priority,
  className,
}: {
  priority: string;
  className?: string;
}) {
  return (
    <span className={cn('text-[length:var(--text-chip)] font-semibold text-muted', className)}>
      {labels[priority] ?? priority}
    </span>
  );
}
