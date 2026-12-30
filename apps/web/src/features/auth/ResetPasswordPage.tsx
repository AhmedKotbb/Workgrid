import { FormEvent, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Button } from '../../components/Button';
import { ErrorState } from '../../components/ErrorState';
import { Input } from '../../components/Input';
import { LogoMark } from '../../components/icons';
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
    <div className="mx-auto w-full max-w-[320px] text-center">
      <div className="mb-6 flex justify-center">
        <LogoMark className="!h-10 !w-10" />
      </div>
      <h1 className="text-[15px] font-medium">Reset password</h1>
      <form className="mt-6 space-y-3 text-left" onSubmit={onSubmit}>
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
        <Button className="h-9 w-full rounded-full" type="submit" disabled={resetPassword.isPending}>
          Update password
        </Button>
      </form>
    </div>
  );
}
