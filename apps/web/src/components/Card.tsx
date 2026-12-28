import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';

export function Card({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLElement> & { children: ReactNode }) {
  return (
    <section
      className={cn(
        'rounded-[var(--radius-card)] border border-border bg-surface p-4 shadow-[var(--shadow)]',
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}
