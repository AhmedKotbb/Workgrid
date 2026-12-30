import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import { cn } from '../lib/cn';

export type SidebarItem = {
  to: string;
  label: string;
  end?: boolean;
};

export function Sidebar({
  brandTo,
  items,
  footer,
}: {
  brandTo: string;
  items: SidebarItem[];
  footer?: ReactNode;
}) {
  return (
    <aside className="hidden h-full w-60 shrink-0 border-r border-border bg-surface min-[700px]:flex min-[700px]:flex-col">
      <div className="flex min-h-[var(--touch-min)] items-center px-6 py-4">
        <NavLink
          to={brandTo}
          className="text-[length:var(--text-section)] font-extrabold text-foreground"
        >
          Workgrid
        </NavLink>
      </div>
      <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-3" aria-label="Primary">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-control)] px-3 font-semibold',
                isActive
                  ? 'bg-accent-soft text-foreground'
                  : 'text-muted hover:bg-accent-soft hover:text-foreground',
              )
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      {footer ? <div className="border-t border-border p-3">{footer}</div> : null}
    </aside>
  );
}
