import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '../lib/cn';

const fieldClass =
  'mt-1 w-full h-8 rounded-[8px] border border-border-strong bg-raised px-2.5 text-[13px] text-foreground placeholder:text-faint outline-none transition-[border-color,box-shadow] duration-150 focus:border-accent focus:shadow-[0_0_0_3px_rgb(94_106_210_/_0.25)] read-only:bg-hover disabled:opacity-60';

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
    <label className="block text-[12px] font-medium text-muted" htmlFor={inputId}>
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
    <textarea
      id={inputId}
      className={cn(fieldClass, 'h-auto min-h-24 py-2', className)}
      {...props}
    />
  );

  if (!label) {
    return control;
  }

  return (
    <label className="block text-[12px] font-medium text-muted" htmlFor={inputId}>
      {label}
      {control}
    </label>
  );
}
