import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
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
    return <p>Loading invitation...</p>;
  }

  if (invitationQuery.error || !invitationQuery.data) {
    return <p className="text-red-600">Invitation not found.</p>;
  }

  const invitation = invitationQuery.data;
  const emailMatches = user?.email.toLowerCase() === invitation.email.toLowerCase();
  const canRespond = Boolean(user?.emailVerifiedAt && emailMatches && invitation.status === 'pending');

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
    <section className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold">Organization invitation</h1>
      <p className="mt-3 text-slate-700">
        You have been invited to join <span className="font-medium">{invitation.organizationName}</span> as{' '}
        {invitation.role}.
      </p>
      <p className="mt-2 text-sm text-slate-500">Invited email: {invitation.email}</p>
      <p className="mt-1 text-sm text-slate-500">Status: {invitation.status}</p>

      {rejected ? <p className="mt-4 text-slate-700">You rejected this invitation.</p> : null}

      {!user ? (
        <div className="mt-6 space-y-2 text-sm">
          <p>Log in or register with {invitation.email} to respond.</p>
          <div className="flex gap-4">
            <Link className="underline" to={withNextPath('/login', next)}>
              Log in
            </Link>
            <Link className="underline" to={withNextPath('/register', next, { email: invitation.email })}>
              Register
            </Link>
          </div>
        </div>
      ) : null}

      {user && !user.emailVerifiedAt ? (
        <p className="mt-6 text-sm text-amber-800">
          Verify your email before accepting or rejecting this invitation.{' '}
          <Link className="underline" to={withNextPath('/verify-email', next)}>
            Verify email
          </Link>
        </p>
      ) : null}

      {user && user.emailVerifiedAt && !emailMatches ? (
        <p className="mt-6 text-sm text-red-600">
          This invitation was sent to {invitation.email}. You are signed in as {user.email}.
        </p>
      ) : null}

      {canRespond && !rejected ? (
        <div className="mt-6 flex gap-3">
          <button
            className="rounded-md bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
            type="button"
            onClick={onAccept}
            disabled={accept.isPending}
          >
            Accept
          </button>
          <button
            className="rounded-md border border-slate-300 px-4 py-2 disabled:opacity-60"
            type="button"
            onClick={onReject}
            disabled={reject.isPending}
          >
            Reject
          </button>
        </div>
      ) : null}

      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
    </section>
  );
}
