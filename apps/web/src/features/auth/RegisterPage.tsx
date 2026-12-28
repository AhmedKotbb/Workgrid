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

export function RegisterPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = getSafeNextPath(params.get('next'));
  const invitedEmail = params.get('email')?.trim().toLowerCase() ?? '';
  const { refetch } = useAuth();
  const register = trpc.auth.register.useMutation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState(invitedEmail);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    try {
      await register.mutateAsync({ name, email, password });
      await refetch();
      navigate(next ?? '/orgs');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <Card className="mx-auto w-full max-w-md p-6">
      <h1 className="text-[length:var(--text-page)] font-extrabold">Create your account</h1>
      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <Input
          id="register-name"
          label="Name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        <Input
          id="register-email"
          label="Email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          readOnly={Boolean(invitedEmail)}
          required
        />
        <Input
          id="register-password"
          label="Password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={8}
          required
        />
        {error ? <ErrorState message={error} /> : null}
        <Button className="w-full" type="submit" disabled={register.isPending}>
          {register.isPending ? 'Creating account...' : 'Register'}
        </Button>
      </form>
      <p className="mt-4 text-muted">
        Already have an account?{' '}
        <Link className="font-semibold text-link" to={withNextPath('/login', next)}>
          Log in
        </Link>
      </p>
    </Card>
  );
}
