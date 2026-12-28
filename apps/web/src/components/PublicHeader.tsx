import { Link } from 'react-router';
import { ThemeToggle } from './ThemeToggle';

export function PublicHeader() {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 min-[700px]:px-6">
        <Link to="/" className="text-[length:var(--text-section)] font-extrabold">
          Workgrid
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <ThemeToggle />
          <Link
            to="/login"
            className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-control)] px-4 font-semibold text-foreground hover:bg-accent-soft"
          >
            Log in
          </Link>
          <Link
            to="/register"
            className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-control)] bg-accent px-4 font-semibold text-accent-foreground"
          >
            Sign up
          </Link>
        </div>
      </div>
    </header>
  );
}
