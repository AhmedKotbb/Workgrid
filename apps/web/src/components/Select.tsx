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
        'mt-1 h-8 w-full rounded-[8px] border border-border-strong bg-raised px-2.5 text-[13px] text-foreground outline-none focus:border-accent focus:shadow-[0_0_0_3px_rgb(94_106_210_/_0.25)] disabled:opacity-60',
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
    <label className="block text-[12px] font-medium text-muted" htmlFor={selectId}>
      {label}
      {control}
    </label>
  );
}
