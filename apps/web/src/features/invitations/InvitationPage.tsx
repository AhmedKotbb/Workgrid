import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { trpc } from '../../lib/trpc';
import { withNextPath } from '../../lib/next-path';
import { getErrorMessage } from '../auth/api-error';
import { useAuth } from '../auth/AuthProvider';

export function InvitationPage() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const invitationQuery = trpc.invitation.getByToken.useQuery({ token }, { retry: false });
  const accept = trpc.invitation.accept.useMutation();
  const reject = trpc.invitation.reject.useMutation();
  const [error, setError] = useState<string | null>(null);
  const [rejected, setRejected] = useState(false);
  const next = `/invitations/${token}`;

  if (invitationQuery.isLoading) {
    return <LoadingState label="Loading invitation..." />;
  }

  if (invitationQuery.error || !invitationQuery.data) {
    return <ErrorState message="Invitation not found." />;
  }

  const invitation = invitationQuery.data;
  const emailMatches = user?.email.toLowerCase() === invitation.email.toLowerCase();
  const canRespond = Boolean(
    user?.emailVerifiedAt && emailMatches && invitation.status === 'pending',
  );

  async function onAccept() {
    setError(null);
    try {
      const result = await accept.mutateAsync({ token });
      navigate(`/orgs/${result.organizationSlug}`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function onReject() {
    setError(null);
    try {
      await reject.mutateAsync({ token });
      setRejected(true);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <Card className="mx-auto w-full max-w-lg p-6">
      <h1 className="text-[length:var(--text-page)] font-extrabold">Organization invitation</h1>
      <p className="mt-3">
        You have been invited to join{' '}
        <span className="font-semibold">{invitation.organizationName}</span> as {invitation.role}.
      </p>
      <p className="mt-2 text-muted">Invited email: {invitation.email}</p>
      <p className="mt-1 text-muted">Status: {invitation.status}</p>

      {rejected ? <p className="mt-4">You rejected this invitation.</p> : null}

      {!user ? (
        <div className="mt-6 space-y-2">
          <p>Log in or register with {invitation.email} to respond.</p>
          <div className="flex gap-4">
            <Link className="font-semibold text-link" to={withNextPath('/login', next)}>
              Log in
            </Link>
            <Link
              className="font-semibold text-link"
              to={withNextPath('/register', next, { email: invitation.email })}
            >
              Register
            </Link>
          </div>
        </div>
      ) : null}

      {user && !user.emailVerifiedAt ? (
        <p className="mt-6 text-warning">
          Verify your email before accepting or rejecting this invitation.{' '}
          <Link className="font-semibold underline" to={withNextPath('/verify-email', next)}>
            Verify email
          </Link>
        </p>
      ) : null}

      {user && user.emailVerifiedAt && !emailMatches ? (
        <div className="mt-6">
          <ErrorState
            message={`This invitation was sent to ${invitation.email}. You are signed in as ${user.email}.`}
          />
        </div>
      ) : null}

      {canRespond && !rejected ? (
        <div className="mt-6 flex gap-3">
          <Button type="button" onClick={onAccept} disabled={accept.isPending}>
            Accept
          </Button>
          <Button variant="secondary" type="button" onClick={onReject} disabled={reject.isPending}>
            Reject
          </Button>
        </div>
      ) : null}

      {error ? (
        <div className="mt-4">
          <ErrorState message={error} />
        </div>
      ) : null}
    </Card>
  );
}
