import { useAuth } from '../auth/AuthProvider';

export function OrgsPlaceholderPage() {
  const { user } = useAuth();

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold">Your organizations</h1>
      <p className="mt-2 text-slate-600">
        Signed in as {user?.name}. Organization management will be added next.
      </p>
    </section>
  );
}
