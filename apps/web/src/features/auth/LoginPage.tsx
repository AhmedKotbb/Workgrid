import { FormEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { trpc } from '../../lib/trpc';
import { getSafeNextPath, withNextPath } from '../../lib/next-path';
import { getErrorMessage } from './api-error';
import { useAuth } from './AuthProvider';

export function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = getSafeNextPath(params.get('next'));
  const { refetch } = useAuth();
  const login = trpc.auth.login.useMutation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    try {
      await login.mutateAsync({ email, password });
      await refetch();
      navigate(next ?? '/orgs');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <section className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold">Log in</h1>
      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <label className="block text-sm font-medium">
          Email
          <input
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button
          className="w-full rounded-md bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
          type="submit"
          disabled={login.isPending}
        >
          {login.isPending ? 'Signing in...' : 'Log in'}
        </button>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        Need an account? <Link to={withNextPath('/register', next)}>Register</Link>
      </p>
      <p className="mt-2 text-sm text-slate-600">
        <Link to="/forgot-password">Forgot password?</Link>
      </p>
    </section>
  );
}
