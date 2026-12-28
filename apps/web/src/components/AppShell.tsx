import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { trpc } from '../lib/trpc';
import { useAuth } from '../features/auth/AuthProvider';

export function AppShell() {
  const { user, refetch } = useAuth();
  const navigate = useNavigate();
  const logout = trpc.auth.logout.useMutation();
  const location = useLocation();
  const orgSlug = location.pathname.match(/^\/orgs\/([^/]+)/)?.[1];
  const unreadQuery = trpc.notification.unreadCount.useQuery(undefined, {
    enabled: Boolean(user),
  });

  async function onLogout() {
    await logout.mutateAsync();
    await refetch();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-lg font-semibold">
            Workgrid
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            {user ? (
              <>
                <Link to="/orgs">Organizations</Link>
                {orgSlug ? (
                  <Link to={`/orgs/${orgSlug}/notifications`}>
                    Notifications
                    {unreadQuery.data?.count ? ` (${unreadQuery.data.count})` : ''}
                  </Link>
                ) : null}
                {user.isSuperAdmin ? <Link to="/admin">Admin</Link> : null}
                <Link to="/profile">Profile</Link>
                <button type="button" onClick={onLogout} className="text-slate-700">
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Log in</Link>
                <Link to="/register">Register</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      {user && !user.emailVerifiedAt ? (
        <div className="border-b border-amber-200 bg-amber-50">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3 text-sm text-amber-900">
            <p>Verify your email before creating or joining an organization.</p>
            <Link to="/verify-email" className="font-medium underline">
              Verify email
            </Link>
          </div>
        </div>
      ) : null}
      <main className="mx-auto max-w-7xl px-6 py-10">
        <Outlet />
      </main>
    </div>
  );
}
