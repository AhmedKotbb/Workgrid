import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { Input } from '../../components/Input';
import { PageHeader } from '../../components/PageHeader';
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
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader title="Workspaces" description="Switch between the organizations you belong to." />
      <div className="overflow-hidden rounded-[8px] border border-border">
        {orgsQuery.data?.length ? (
          orgsQuery.data.map((membership) => (
            <Link
              key={membership.id}
              to={`/orgs/${membership.organization.slug}`}
              className="flex h-11 items-center gap-3 border-b border-border px-3 last:border-b-0 hover:bg-hover"
            >
              <Avatar name={membership.organization.name} />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium">{membership.organization.name}</p>
                <p className="text-[12px] text-muted">{membership.role}</p>
              </div>
            </Link>
          ))
        ) : (
          <EmptyState title="You do not belong to an organization yet." />
        )}
      </div>

      <Card>
        <h2 className="text-[13px] font-medium">Pending invitations</h2>
        <div className="mt-3 space-y-2">
          {invitationsQuery.data?.length ? (
            invitationsQuery.data.map((invitation) => (
              <div
                key={invitation.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] px-1 py-2"
              >
                <div>
                  <p className="text-[13px] font-medium">{invitation.organizationName}</p>
                  <p className="text-[12px] text-muted">Invited as {invitation.role}</p>
                </div>
                {user?.emailVerifiedAt ? (
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      type="button"
                      onClick={async () => {
                        setError(null);
                        try {
                          const result = await acceptInvitation.mutateAsync({
                            invitationId: invitation.id,
                          });
                          navigate(`/orgs/${result.organizationSlug}`);
                        } catch (err) {
                          setError(getErrorMessage(err));
                        }
                      }}
                    >
                      Accept
                    </Button>
                    <Button
                      variant="danger"
                      type="button"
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
                    </Button>
                  </div>
                ) : (
                  <p className="text-warning">Verify your email to respond.</p>
                )}
              </div>
            ))
          ) : (
            <EmptyState title="You have no pending invitations." />
          )}
        </div>
        {error ? (
          <div className="mt-3">
            <ErrorState message={error} />
          </div>
        ) : null}
      </Card>

      <Card>
        <h2 className="text-[13px] font-medium">Create workspace</h2>
        {user?.emailVerifiedAt ? (
          <form className="mt-3 space-y-3" onSubmit={onCreate}>
            <Input
              id="org-name"
              label="Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
            {error ? <ErrorState message={error} /> : null}
            <Button type="submit">Create</Button>
          </form>
        ) : (
          <p className="mt-3 text-warning">Verify your email before creating an organization.</p>
        )}
      </Card>
    </div>
  );
}
