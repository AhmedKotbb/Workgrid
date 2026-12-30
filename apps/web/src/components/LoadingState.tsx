export function LoadingState({ label = 'Loading...' }: { label?: string }) {
  return (
    <p className="px-1 py-6 text-[13px] text-muted" role="status" aria-live="polite">
      {label}
    </p>
  );
}
