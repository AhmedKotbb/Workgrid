import type { InputHTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';

export function Checkbox({
  label,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode }) {
  return (
    <label
      className={cn(
        'flex min-h-[var(--touch-min)] items-center gap-3 text-[length:var(--text-body)]',
        className,
      )}
    >
      <input
        type="checkbox"
        className="size-5 shrink-0 rounded-[4px] border border-border accent-[var(--accent)]"
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}
