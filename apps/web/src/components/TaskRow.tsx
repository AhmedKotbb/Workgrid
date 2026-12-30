import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { cn } from '../lib/cn';
import { Avatar } from './Avatar';
import { PriorityLabel } from './PriorityLabel';
import { StatusChip, type StatusChipValue } from './StatusChip';

export function TaskRow({
  to,
  title,
  status,
  priority,
  assigneeName,
  dueLabel,
  meta,
  className,
}: {
  to: string;
  title: string;
  status?: StatusChipValue;
  priority?: string;
  assigneeName?: string | null;
  dueLabel?: string | null;
  meta?: ReactNode;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={cn(
        'flex min-h-[var(--touch-min)] items-center gap-3 border-b border-border px-1 py-3 last:border-b-0 hover:bg-accent-soft',
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-foreground">{title}</p>
        {meta ? (
          <div className="mt-1 text-[length:var(--text-chip)] text-muted min-[700px]:hidden">
            {meta}
          </div>
        ) : null}
      </div>
      {priority ? (
        <span className="hidden min-[700px]:inline">
          <PriorityLabel priority={priority} />
        </span>
      ) : null}
      {status ? <StatusChip status={status} /> : null}
      {assigneeName ? (
        <span className="hidden min-[700px]:inline">
          <Avatar name={assigneeName} />
        </span>
      ) : null}
      {dueLabel ? (
        <span className="hidden w-16 text-right text-[length:var(--text-chip)] text-muted min-[700px]:inline">
          {dueLabel}
        </span>
      ) : null}
    </Link>
  );
}
