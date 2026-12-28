import { FormEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ErrorState } from '../../components/ErrorState';
import { Input } from '../../components/Input';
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
    <Card className="mx-auto w-full max-w-md p-6">
      <h1 className="text-[length:var(--text-page)] font-extrabold">Log in</h1>
      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <Input
          id="login-email"
          label="Email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <Input
          id="login-password"
          label="Password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
        {error ? <ErrorState message={error} /> : null}
        <Button className="w-full" type="submit" disabled={login.isPending}>
          {login.isPending ? 'Signing in...' : 'Log in'}
        </Button>
      </form>
      <p className="mt-4 text-muted">
        Need an account?{' '}
        <Link className="font-semibold text-link" to={withNextPath('/register', next)}>
          Register
        </Link>
      </p>
      <p className="mt-2">
        <Link className="font-semibold text-link" to="/forgot-password">
          Forgot password?
        </Link>
      </p>
    </Card>
  );
}
