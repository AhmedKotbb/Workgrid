import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../auth/AuthProvider';

export function RequireSuperAdmin() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <p>Loading session...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!user.isSuperAdmin) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Forbidden</h1>
        <p className="mt-2 text-slate-600">You do not have permission to open the Super Admin area.</p>
      </section>
    );
  }

  return <Outlet />;
}
