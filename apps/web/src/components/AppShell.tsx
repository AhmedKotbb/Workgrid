import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { trpc } from '../lib/trpc';
import { cn } from '../lib/cn';
import { useAuth } from '../features/auth/AuthProvider';
import { Button } from './Button';
import { Dropdown, DropdownItem } from './Dropdown';
import { PublicHeader } from './PublicHeader';
import { Sidebar, type SidebarItem } from './Sidebar';
import { ThemeToggle } from './ThemeToggle';

const publicPaths = new Set([
  '/',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
]);

export function AppShell() {
  const { user, refetch } = useAuth();
  const navigate = useNavigate();
  const logout = trpc.auth.logout.useMutation();
  const location = useLocation();
  const orgSlug = location.pathname.match(/^\/orgs\/([^/]+)/)?.[1];
  const unreadQuery = trpc.notification.unreadCount.useQuery(undefined, {
    enabled: Boolean(user),
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  async function onLogout() {
    await logout.mutateAsync();
    await refetch();
    navigate('/login');
  }

  const items: SidebarItem[] = user
    ? [
        { to: '/orgs', label: 'Organizations', end: true },
        ...(orgSlug
          ? [
              { to: `/orgs/${orgSlug}`, label: 'Home', end: true },
              { to: `/orgs/${orgSlug}/projects`, label: 'Projects' },
              { to: `/orgs/${orgSlug}/teams`, label: 'Teams' },
              {
                to: `/orgs/${orgSlug}/notifications`,
                label: unreadQuery.data?.count
                  ? `Notifications (${unreadQuery.data.count})`
                  : 'Notifications',
              },
              { to: `/orgs/${orgSlug}/settings`, label: 'Settings' },
              { to: `/orgs/${orgSlug}/billing`, label: 'Billing' },
            ]
          : []),
        ...(user.isSuperAdmin ? [{ to: '/admin', label: 'Admin' }] : []),
        { to: '/profile', label: 'Profile' },
      ]
    : [
        { to: '/login', label: 'Log in' },
        { to: '/register', label: 'Register' },
      ];

  const brandTo = orgSlug ? `/orgs/${orgSlug}` : user ? '/orgs' : '/';
  const isPublic =
    publicPaths.has(location.pathname) || location.pathname.startsWith('/invitations/');

  if (isPublic) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <PublicHeader />
        <main className={location.pathname === '/' ? undefined : 'px-4 py-10 min-[700px]:px-6'}>
          <Outlet />
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">
      <div className="flex min-h-0 min-w-0 flex-1">
        <Sidebar
          brandTo={brandTo}
          items={items}
          footer={
            user ? (
              <Button variant="ghost" className="w-full" onClick={() => void onLogout()}>
                Log out
              </Button>
            ) : null
          }
        />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <header className="shrink-0 border-b border-border bg-surface min-[700px]:hidden">
            <div className="flex items-center justify-between gap-3 px-4 py-2">
              <Link to={brandTo} className="text-[length:var(--text-section)] font-extrabold">
                Workgrid
              </Link>
              <div className="flex items-center gap-2">
                <ThemeToggle />
                <Button
                  variant="secondary"
                  aria-expanded={mobileOpen}
                  aria-controls="mobile-nav"
                  onClick={() => setMobileOpen((open) => !open)}
                >
                  Menu
                </Button>
              </div>
            </div>
            {mobileOpen ? (
              <nav id="mobile-nav" className="flex flex-col gap-1 px-3 pb-3" aria-label="Primary">
                {items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-control)] px-3 font-semibold',
                        isActive ? 'bg-accent-soft text-foreground' : 'text-muted',
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
                {user ? (
                  <Button variant="ghost" className="justify-start" onClick={() => void onLogout()}>
                    Log out
                  </Button>
                ) : null}
              </nav>
            ) : null}
          </header>
          <div className="hidden shrink-0 items-center justify-end gap-2 border-b border-border bg-surface px-6 py-2 min-[700px]:flex">
            <ThemeToggle />
            {user ? (
              <Dropdown label={user.name}>
                <DropdownItem
                  onClick={() => {
                    navigate('/profile');
                  }}
                >
                  Profile
                </DropdownItem>
                <DropdownItem onClick={() => void onLogout()}>Log out</DropdownItem>
              </Dropdown>
            ) : (
              <div className="flex gap-2">
                <Link
                  className="inline-flex min-h-[var(--touch-min)] items-center px-3 font-semibold text-link"
                  to="/login"
                >
                  Log in
                </Link>
                <Link
                  className="inline-flex min-h-[var(--touch-min)] items-center px-3 font-semibold text-link"
                  to="/register"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
          {user && !user.emailVerifiedAt ? (
            <div className="shrink-0 border-b border-border bg-warning-soft">
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-warning min-[700px]:px-6">
                <p>Verify your email before creating or joining an organization.</p>
                <Link to="/verify-email" className="font-semibold underline">
                  Verify email
                </Link>
              </div>
            </div>
          ) : null}
          <main className="min-h-0 flex-1 overflow-y-auto px-4 py-6 min-[700px]:px-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
