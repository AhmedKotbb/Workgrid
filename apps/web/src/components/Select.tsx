import type { SelectHTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export function Select({
  label,
  className,
  id,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  const selectId = id ?? props.name;
  const control = (
    <select
      id={selectId}
      className={cn(
        'mt-1 w-full min-h-[var(--touch-min)] rounded-[var(--radius-control)] border border-border bg-surface px-3 text-[length:var(--text-body)] text-foreground disabled:opacity-60',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );

  if (!label) {
    return control;
  }

  return (
    <label
      className="block text-[length:var(--text-body)] font-semibold text-foreground"
      htmlFor={selectId}
    >
      {label}
      {control}
    </label>
  );
}
