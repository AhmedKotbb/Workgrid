import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { trpc } from '../../lib/trpc';
import { getSafeNextPath } from '../../lib/next-path';
import { getErrorMessage } from './api-error';
import { useAuth } from './AuthProvider';

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const next = getSafeNextPath(params.get('next'));
  const { user, refetch } = useAuth();
  const verify = trpc.auth.verifyEmail.useMutation();
  const resend = trpc.auth.requestEmailVerification.useMutation();
  const [message, setMessage] = useState('Verifying your email...');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setError('Verification token is missing');
      setMessage('');
      return;
    }

    verify
      .mutateAsync({ token })
      .then(async () => {
        await refetch();
        setMessage('Your email is verified.');
      })
      .catch((err: unknown) => {
        setMessage('');
        setError(getErrorMessage(err));
      });
  }, [token]);

  return (
    <section className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold">Verify email</h1>
      {message ? <p className="mt-4 text-slate-700">{message}</p> : null}
      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
      {user && !user.emailVerifiedAt ? (
        <button
          className="mt-4 rounded-md bg-slate-900 px-4 py-2 text-white"
          type="button"
          onClick={() => resend.mutate()}
        >
          Resend verification email
        </button>
      ) : null}
      <p className="mt-4 text-sm">
        <Link to={next ?? '/orgs'}>Continue</Link>
      </p>
    </section>
  );
}
