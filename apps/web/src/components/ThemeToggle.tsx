import { useTheme } from './ThemeProvider';
import { Button } from './Button';

export function ThemeToggle() {
  const { resolved, toggle } = useTheme();

  return (
    <Button
      variant="secondary"
      onClick={toggle}
      aria-label={resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {resolved === 'dark' ? 'Light' : 'Dark'}
    </Button>
  );
}
