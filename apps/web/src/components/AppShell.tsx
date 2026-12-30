import { useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { trpc } from '../lib/trpc';
import { useAuth } from '../features/auth/AuthProvider';
import { Button } from './Button';
import { PublicHeader } from './PublicHeader';
import { Sidebar, sidebarIcons, type SidebarItem } from './Sidebar';
import { ThemeToggle } from './ThemeToggle';
import { IconMenu } from './icons';

const publicPaths = new Set([
  '/',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
]);

function pageTitle(pathname: string) {
  if (pathname === '/orgs') return 'Workspaces';
  if (pathname === '/profile') return 'Profile';
  if (pathname.startsWith('/admin/users')) return 'Users';
  if (pathname.startsWith('/admin')) return 'Admin';
  if (pathname.endsWith('/projects')) return 'Projects';
  if (pathname.includes('/projects/') && pathname.includes('/tasks/')) return 'Task';
  if (pathname.includes('/projects/')) return 'Project';
  if (pathname.endsWith('/teams')) return 'Teams';
  if (pathname.includes('/teams/')) return 'Team';
  if (pathname.endsWith('/notifications')) return 'Inbox';
  if (pathname.endsWith('/settings')) return 'Settings';
  if (pathname.endsWith('/billing')) return 'Billing';
  if (pathname.startsWith('/orgs/')) return 'Home';
  return 'Workgrid';
}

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
        { to: '/orgs', label: 'Workspaces', end: true, icon: sidebarIcons.orgs },
        ...(orgSlug
          ? [
              { to: `/orgs/${orgSlug}`, label: 'Home', end: true, icon: sidebarIcons.home },
              {
                to: `/orgs/${orgSlug}/notifications`,
                label: 'Inbox',
                icon: sidebarIcons.inbox,
                badge: unreadQuery.data?.count || undefined,
              },
              {
                to: `/orgs/${orgSlug}/projects`,
                label: 'Projects',
                end: true,
                icon: sidebarIcons.projects,
              },
              { to: `/orgs/${orgSlug}/teams`, label: 'Teams', end: true, icon: sidebarIcons.teams },
              { to: `/orgs/${orgSlug}/settings`, label: 'Settings', icon: sidebarIcons.settings },
              { to: `/orgs/${orgSlug}/billing`, label: 'Billing', icon: sidebarIcons.billing },
            ]
          : []),
        ...(user.isSuperAdmin ? [{ to: '/admin', label: 'Admin', icon: sidebarIcons.admin }] : []),
        { to: '/profile', label: 'Profile', icon: sidebarIcons.profile },
      ]
    : [
        { to: '/login', label: 'Log in' },
        { to: '/register', label: 'Register' },
      ];

  const brandTo = orgSlug ? `/orgs/${orgSlug}` : user ? '/orgs' : '/';
  const isPublic =
    publicPaths.has(location.pathname) || location.pathname.startsWith('/invitations/');
  const title = useMemo(() => pageTitle(location.pathname), [location.pathname]);

  if (isPublic) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <PublicHeader />
        <main className={location.pathname === '/' ? undefined : 'px-4 py-16 min-[700px]:px-6'}>
          <Outlet />
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">
      <div className="hidden min-[700px]:flex">
        <Sidebar
          orgSlug={orgSlug}
          items={items}
          userName={user?.name}
          isSuperAdmin={user?.isSuperAdmin}
          onLogout={() => void onLogout()}
        />
      </div>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-border px-3 min-[700px]:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <Button
              variant="ghost"
              className="min-[700px]:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileOpen((open) => !open)}
            >
              <IconMenu />
              Menu
            </Button>
            <Link to={brandTo} className="truncate text-[13px] font-medium text-foreground">
              {title}
            </Link>
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle />
          </div>
        </header>
        {mobileOpen ? (
          <div id="mobile-nav" className="border-b border-border min-[700px]:hidden">
            <Sidebar
              orgSlug={orgSlug}
              items={items}
              userName={user?.name}
              isSuperAdmin={user?.isSuperAdmin}
              onLogout={() => void onLogout()}
              onNavigate={() => setMobileOpen(false)}
              className="h-auto max-h-[70vh] w-full"
            />
          </div>
        ) : null}
        {user && !user.emailVerifiedAt ? (
          <div className="shrink-0 border-b border-border bg-warning-soft">
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2 text-[13px] text-warning">
              <p>Verify your email before creating or joining an organization.</p>
              <Link to="/verify-email" className="font-medium underline">
                Verify email
              </Link>
            </div>
          </div>
        ) : null}
        <main className="min-h-0 flex-1 overflow-y-auto px-4 py-4 min-[700px]:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
