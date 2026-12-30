import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const variantClass: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-foreground hover:brightness-110',
  secondary:
    'border border-border-strong bg-raised text-foreground hover:bg-hover',
  ghost: 'bg-transparent text-muted hover:bg-hover hover:text-foreground',
  danger: 'bg-danger-soft text-danger hover:brightness-110',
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
        'inline-flex h-8 items-center justify-center gap-1.5 rounded-[8px] px-3 text-[13px] font-medium transition-[background-color,filter,color] duration-150 disabled:cursor-not-allowed disabled:opacity-60',
        variantClass[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
