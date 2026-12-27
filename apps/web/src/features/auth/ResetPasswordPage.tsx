import { FormEvent, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { trpc } from '../../lib/trpc';
import { getErrorMessage } from './api-error';
import { useAuth } from './AuthProvider';

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const navigate = useNavigate();
  const { refetch } = useAuth();
  const resetPassword = trpc.auth.resetPassword.useMutation();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    try {
      await resetPassword.mutateAsync({ token, password });
      await refetch();
      navigate('/orgs');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <section className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold">Reset password</h1>
      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <label className="block text-sm font-medium">
          New password
          <input
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
            required
          />
        </label>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button
          className="w-full rounded-md bg-slate-900 px-4 py-2 text-white"
          type="submit"
          disabled={resetPassword.isPending}
        >
          Update password
        </button>
      </form>
    </section>
  );
}
