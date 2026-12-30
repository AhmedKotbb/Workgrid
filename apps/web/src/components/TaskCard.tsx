import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { cn } from '../lib/cn';
import { Avatar } from './Avatar';
import { PriorityLabel } from './PriorityLabel';

export function TaskCard({
  to,
  title,
  priority,
  dueLabel,
  assigneeName,
  footer,
  className,
}: {
  to: string;
  title: string;
  priority?: string;
  dueLabel?: string | null;
  assigneeName?: string | null;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <article
      className={cn(
        'rounded-[var(--radius-card)] border border-border bg-surface p-3 shadow-[var(--shadow)]',
        className,
      )}
    >
      <Link to={to} className="font-semibold text-foreground hover:text-link">
        {title}
      </Link>
      {priority ? (
        <div className="mt-2">
          <PriorityLabel priority={priority} />
        </div>
      ) : null}
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-[length:var(--text-chip)] text-muted">
          {dueLabel || 'No due date'}
        </span>
        {assigneeName ? <Avatar name={assigneeName} /> : null}
      </div>
      {footer ? <div className="mt-3">{footer}</div> : null}
    </article>
  );
}
