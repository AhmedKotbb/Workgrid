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
    <div className="mx-auto w-full max-w-[320px] text-center">
      <div className="mb-6 flex justify-center">
        <LogoMark className="!h-10 !w-10" />
      </div>
      <h1 className="text-[15px] font-medium text-foreground">Create your Workgrid account</h1>
      <form className="mt-6 space-y-3 text-left" onSubmit={onSubmit}>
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
        <Button className="mt-2 h-9 w-full rounded-full" type="submit" disabled={register.isPending}>
          {register.isPending ? 'Creating account...' : 'Continue with email'}
        </Button>
      </form>
      <p className="mt-6 text-[13px] text-muted">
        Already have an account?{' '}
        <Link className="font-medium text-foreground hover:underline" to={withNextPath('/login', next)}>
          Log in
        </Link>
      </p>
    </div>
  );
}
