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
        'rounded-[8px] border border-border bg-surface p-4',
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}
