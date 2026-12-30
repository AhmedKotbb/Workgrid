import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Button } from '../../components/Button';
import { ErrorState } from '../../components/ErrorState';
import { LogoMark } from '../../components/icons';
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
    <div className="mx-auto w-full max-w-[360px] text-center">
      <div className="mb-6 flex justify-center">
        <LogoMark className="!h-10 !w-10" />
      </div>
      <h1 className="text-[15px] font-medium">Verify email</h1>
      {message ? <p className="mt-4 text-muted">{message}</p> : null}
      {error ? (
        <div className="mt-4">
          <ErrorState message={error} />
        </div>
      ) : null}
      {user && !user.emailVerifiedAt ? (
        <Button className="mt-4" type="button" onClick={() => resend.mutate()}>
          Resend verification email
        </Button>
      ) : null}
      <p className="mt-4">
        <Link className="text-[13px] text-muted hover:text-foreground" to={next ?? '/orgs'}>
          Continue
        </Link>
      </p>
    </div>
  );
}
