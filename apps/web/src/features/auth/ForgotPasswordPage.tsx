import { FormEvent, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '../../components/Button';
import { ErrorState } from '../../components/ErrorState';
import { Input } from '../../components/Input';
import { LogoMark } from '../../components/icons';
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
    <div className="mx-auto w-full max-w-[320px] text-center">
      <div className="mb-6 flex justify-center">
        <LogoMark className="!h-10 !w-10" />
      </div>
      <h1 className="text-[15px] font-medium">Forgot password</h1>
      <form className="mt-6 space-y-3 text-left" onSubmit={onSubmit}>
        <Input
          id="forgot-email"
          label="Email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        {message ? <p className="text-muted">{message}</p> : null}
        {error ? <ErrorState message={error} /> : null}
        <Button className="h-9 w-full rounded-full" type="submit" disabled={requestReset.isPending}>
          Send reset link
        </Button>
      </form>
      <p className="mt-6">
        <Link className="text-[13px] text-muted hover:text-foreground" to="/login">
          Back to log in
        </Link>
      </p>
    </div>
  );
}
