import { Link } from 'react-router';
import { LogoMark } from './icons';
import { ThemeToggle } from './ThemeToggle';

export function PublicHeader() {
  return (
    <header className="border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 min-[700px]:px-6">
        <Link to="/" className="flex items-center gap-2 text-[14px] font-semibold text-foreground">
          <LogoMark />
          Workgrid
        </Link>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Link
            to="/login"
            className="inline-flex h-8 items-center rounded-[8px] px-3 text-[13px] font-medium text-muted hover:text-foreground"
          >
            Log in
          </Link>
          <Link
            to="/register"
            className="inline-flex h-8 items-center rounded-full bg-foreground px-3.5 text-[13px] font-medium text-background"
          >
            Sign up
          </Link>
        </div>
      </div>
    </header>
  );
}
