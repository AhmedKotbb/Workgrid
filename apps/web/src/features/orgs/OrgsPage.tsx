import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { trpc } from '../../lib/trpc';
import { getErrorMessage } from '../auth/api-error';
import { useAuth } from '../auth/AuthProvider';

export function OrgsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const orgsQuery = trpc.organization.listMine.useQuery();
  const invitationsQuery = trpc.invitation.listMine.useQuery();
  const createOrg = trpc.organization.create.useMutation();
  const acceptInvitation = trpc.invitation.accept.useMutation();
  const rejectInvitation = trpc.invitation.reject.useMutation();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    setError(null);

    try {
      const organization = await createOrg.mutateAsync({ name });
      await orgsQuery.refetch();
      navigate(`/orgs/${organization.slug}`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Your organizations</h1>
        <div className="mt-4 space-y-2">
          {orgsQuery.data?.length ? (
            orgsQuery.data.map((membership) => (
              <Link
                key={membership.id}
                to={`/orgs/${membership.organization.slug}`}
                className="block rounded-md border border-slate-200 px-4 py-3 hover:bg-slate-50"
              >
                <p className="font-medium">{membership.organization.name}</p>
                <p className="text-sm text-slate-500">{membership.role}</p>
              </Link>
            ))
          ) : (
            <p className="text-slate-600">You do not belong to an organization yet.</p>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Pending invitations</h2>
        <div className="mt-4 space-y-3">
          {invitationsQuery.data?.length ? (
            invitationsQuery.data.map((invitation) => (
              <div
                key={invitation.id}
                className="flex items-center justify-between rounded-md border border-slate-200 px-4 py-3"
              >
                <div>
                  <p className="font-medium">{invitation.organizationName}</p>
                  <p className="text-sm text-slate-500">Invited as {invitation.role}</p>
                </div>
                {user?.emailVerifiedAt ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="text-sm underline"
                      onClick={async () => {
                        setError(null);
                        try {
                          const result = await acceptInvitation.mutateAsync({ invitationId: invitation.id });
                          navigate(`/orgs/${result.organizationSlug}`);
                        } catch (err) {
                          setError(getErrorMessage(err));
                        }
                      }}
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      className="text-sm text-red-600 underline"
                      onClick={async () => {
                        setError(null);
                        try {
                          await rejectInvitation.mutateAsync({ invitationId: invitation.id });
                          await invitationsQuery.refetch();
                        } catch (err) {
                          setError(getErrorMessage(err));
                        }
                      }}
                    >
                      Reject
                    </button>
                  </div>
                ) : (
                  <p className="text-sm text-amber-800">Verify your email to respond.</p>
                )}
              </div>
            ))
          ) : (
            <p className="text-slate-600">You have no pending invitations.</p>
          )}
        </div>
        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Create organization</h2>
        {user?.emailVerifiedAt ? (
          <form className="mt-4 space-y-4" onSubmit={onCreate}>
            <label className="block text-sm font-medium">
              Name
              <input
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </label>
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <button className="rounded-md bg-slate-900 px-4 py-2 text-white" type="submit">
              Create
            </button>
          </form>
        ) : (
          <p className="mt-3 text-sm text-amber-800">Verify your email before creating an organization.</p>
        )}
      </section>
    </div>
  );
}
