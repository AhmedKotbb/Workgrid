import { FormEvent, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ErrorState } from '../../components/ErrorState';
import { Input } from '../../components/Input';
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
    <Card className="mx-auto w-full max-w-md p-6">
      <h1 className="text-[length:var(--text-page)] font-extrabold">Forgot password</h1>
      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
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
        <Button className="w-full" type="submit" disabled={requestReset.isPending}>
          Send reset link
        </Button>
      </form>
      <p className="mt-4">
        <Link className="font-semibold text-link" to="/login">
          Back to log in
        </Link>
      </p>
    </Card>
  );
}
