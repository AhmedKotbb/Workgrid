import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const variantClass: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-foreground hover:opacity-90',
  secondary: 'border border-border bg-surface text-foreground hover:bg-accent-soft',
  ghost: 'bg-transparent text-foreground hover:bg-accent-soft',
  danger: 'bg-danger-soft text-danger hover:opacity-90',
};

export function Button({
  variant = 'primary',
  className,
  children,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  children: ReactNode;
}) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-[var(--touch-min)] items-center justify-center gap-2 rounded-[var(--radius-control)] px-4 text-[length:var(--text-body)] font-semibold transition-opacity disabled:cursor-not-allowed disabled:opacity-60',
        variantClass[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
