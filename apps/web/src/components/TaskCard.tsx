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
        'rounded-[8px] border border-border bg-raised p-2.5 hover:border-border-strong',
        className,
      )}
    >
      <Link to={to} className="text-[13px] font-medium text-foreground hover:text-link">
        {title}
      </Link>
      {priority ? (
        <div className="mt-2">
          <PriorityLabel priority={priority} />
        </div>
      ) : null}
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[12px] text-muted">{dueLabel || 'No due date'}</span>
        {assigneeName ? <Avatar name={assigneeName} size="sm" /> : null}
      </div>
      {footer ? <div className="mt-2">{footer}</div> : null}
    </article>
  );
}
