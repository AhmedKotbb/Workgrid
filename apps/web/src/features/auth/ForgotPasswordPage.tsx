import { FormEvent, useState } from 'react';
import { Link } from 'react-router';
import { trpc } from '../../lib/trpc';
import { getErrorMessage } from './api-error';

export function ForgotPasswordPage() {
  const requestReset = trpc.auth.requestPasswordReset.useMutation();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    try {
      const result = await requestReset.mutateAsync({ email });
      setMessage(result.message);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <section className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold">Forgot password</h1>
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
        {message ? <p className="text-sm text-slate-700">{message}</p> : null}
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button
          className="w-full rounded-md bg-slate-900 px-4 py-2 text-white"
          type="submit"
          disabled={requestReset.isPending}
        >
          Send reset link
        </button>
      </form>
      <p className="mt-4 text-sm">
        <Link to="/login">Back to log in</Link>
      </p>
    </section>
  );
}
