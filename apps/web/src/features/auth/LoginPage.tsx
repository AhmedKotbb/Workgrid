import { FormEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Button } from '../../components/Button';
import { ErrorState } from '../../components/ErrorState';
import { Input } from '../../components/Input';
import { LogoMark } from '../../components/icons';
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
    <div className="mx-auto w-full max-w-[320px] text-center">
      <div className="mb-6 flex justify-center">
        <LogoMark className="!h-10 !w-10" />
      </div>
      <h1 className="text-[15px] font-medium text-foreground">Log in to Workgrid</h1>
      <form className="mt-6 space-y-3 text-left" onSubmit={onSubmit}>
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
        <Button className="mt-2 h-9 w-full rounded-full" type="submit" disabled={login.isPending}>
          {login.isPending ? 'Signing in...' : 'Continue with email'}
        </Button>
      </form>
      <p className="mt-6 text-[13px] text-muted">
        Don’t have an account?{' '}
        <Link className="font-medium text-foreground hover:underline" to={withNextPath('/register', next)}>
          Sign up
        </Link>
      </p>
      <p className="mt-2">
        <Link className="text-[13px] text-muted hover:text-foreground" to="/forgot-password">
          Forgot password?
        </Link>
      </p>
    </div>
  );
}
