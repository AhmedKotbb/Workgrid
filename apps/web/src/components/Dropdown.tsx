import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { cn } from '../lib/cn';

export function Dropdown({
  label,
  children,
  align = 'right',
  className,
  triggerClassName,
}: {
  label: ReactNode;
  children: ReactNode;
  align?: 'left' | 'right';
  className?: string;
  triggerClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <div className={cn('relative', className)} ref={rootRef}>
      <button
        type="button"
        className={cn(
          'inline-flex h-8 items-center rounded-[6px] px-2 text-[13px] font-medium text-foreground hover:bg-hover',
          triggerClassName,
        )}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
      >
        {label}
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          className={cn(
            'absolute z-30 mt-1 min-w-52 rounded-[8px] border border-border bg-raised p-1 shadow-[var(--shadow)]',
            align === 'right' ? 'right-0' : 'left-0',
          )}
          onClick={() => setOpen(false)}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

export function DropdownItem({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      className="flex h-8 w-full items-center rounded-[6px] px-2 text-left text-[13px] text-secondary hover:bg-hover hover:text-foreground"
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function DropdownLabel({ children }: { children: ReactNode }) {
  return <p className="px-2 py-1.5 text-[11px] font-medium text-faint">{children}</p>;
}
