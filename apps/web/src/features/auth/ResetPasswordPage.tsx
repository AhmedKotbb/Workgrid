import { FormEvent, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ErrorState } from '../../components/ErrorState';
import { Input } from '../../components/Input';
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
    <Card className="mx-auto w-full max-w-md p-6">
      <h1 className="text-[length:var(--text-page)] font-extrabold">Reset password</h1>
      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <Input
          id="reset-password"
          label="New password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={8}
          required
        />
        {error ? <ErrorState message={error} /> : null}
        <Button className="w-full" type="submit" disabled={resetPassword.isPending}>
          Update password
        </Button>
      </form>
    </Card>
  );
}
