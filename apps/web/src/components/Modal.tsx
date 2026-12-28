import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Button } from './Button';

export function Modal({
  open,
  title,
  children,
  onClose,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    if (open && !dialog.open) {
      dialog.showModal();
    }
    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="w-[min(100%-2rem,32rem)] rounded-[var(--radius-card)] border border-border bg-surface p-0 text-foreground shadow-[var(--shadow)] backdrop:bg-[rgb(17_23_35_/_0.45)]"
      onClose={onClose}
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <h2 id={titleId} className="text-[length:var(--text-section)] font-semibold">
          {title}
        </h2>
        <Button variant="ghost" onClick={onClose} aria-label="Close dialog">
          Close
        </Button>
      </div>
      <div className="p-4">{children}</div>
    </dialog>
  );
}
