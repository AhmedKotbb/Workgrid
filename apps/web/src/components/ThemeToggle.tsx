import { useTheme } from './ThemeProvider';

export function ThemeToggle() {
  const { resolved, toggle } = useTheme();

  return (
    <button
      type="button"
      onClick={toggle}
      className="inline-flex h-7 items-center rounded-[6px] px-2 text-[12px] font-medium text-muted hover:bg-hover hover:text-foreground"
      aria-label={resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {resolved === 'dark' ? 'Light' : 'Dark'}
    </button>
  );
}
