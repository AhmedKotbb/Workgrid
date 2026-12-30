import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '../lib/cn';

const fieldClass =
  'mt-1 w-full min-h-[var(--touch-min)] rounded-[var(--radius-control)] border border-border bg-surface px-3 text-[length:var(--text-body)] text-foreground placeholder:text-muted read-only:bg-accent-soft disabled:opacity-60';

export function Input({
  label,
  className,
  id,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  const inputId = id ?? props.name;
  const control = <input id={inputId} className={cn(fieldClass, className)} {...props} />;

  if (!label) {
    return control;
  }

  return (
    <label
      className="block text-[length:var(--text-body)] font-semibold text-foreground"
      htmlFor={inputId}
    >
      {label}
      {control}
    </label>
  );
}

export function Textarea({
  label,
  className,
  id,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  const inputId = id ?? props.name;
  const control = (
    <textarea id={inputId} className={cn(fieldClass, 'min-h-24 py-3', className)} {...props} />
  );

  if (!label) {
    return control;
  }

  return (
    <label
      className="block text-[length:var(--text-body)] font-semibold text-foreground"
      htmlFor={inputId}
    >
      {label}
      {control}
    </label>
  );
}
