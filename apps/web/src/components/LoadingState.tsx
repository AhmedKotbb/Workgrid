export function LoadingState({ label = 'Loading...' }: { label?: string }) {
  return (
    <p className="text-muted" role="status" aria-live="polite">
      {label}
    </p>
  );
}
