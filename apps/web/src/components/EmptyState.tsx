import type { ReactNode } from 'react';

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="px-3 py-5 text-center">
      <p className="text-[13px] font-medium text-muted">{title}</p>
      {description ? <p className="mt-1 text-[12px] text-faint">{description}</p> : null}
      {action ? <div className="mt-3 flex justify-center">{action}</div> : null}
    </div>
  );
}
