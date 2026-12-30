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
        'flex h-9 items-center gap-3 border-b border-border px-2 last:border-b-0 hover:bg-hover',
        className,
      )}
    >
      {status ? <StatusChip status={status} className="hidden min-w-[92px] min-[700px]:inline-flex" /> : null}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-foreground">{title}</p>
        {meta ? (
          <div className="truncate text-[12px] text-muted min-[700px]:hidden">{meta}</div>
        ) : null}
      </div>
      {priority ? (
        <span className="hidden min-[700px]:inline">
          <PriorityLabel priority={priority} />
        </span>
      ) : null}
      {assigneeName ? (
        <span className="hidden min-[700px]:inline">
          <Avatar name={assigneeName} size="sm" />
        </span>
      ) : null}
      {dueLabel ? (
        <span className="hidden w-16 text-right text-[12px] text-muted min-[700px]:inline">
          {dueLabel}
        </span>
      ) : null}
    </Link>
  );
}
