import type { InputHTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';

export function Checkbox({
  label,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode }) {
  return (
    <label className={cn('flex h-8 items-center gap-2 text-[13px]', className)}>
      <input
        type="checkbox"
        className="size-3.5 shrink-0 rounded-[3px] border border-border-strong accent-[var(--accent)]"
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}
