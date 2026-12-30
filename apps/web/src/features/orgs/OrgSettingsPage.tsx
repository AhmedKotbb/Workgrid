import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { Input } from '../../components/Input';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import { Select } from '../../components/Select';
import { trpc } from '../../lib/trpc';
import { getErrorMessage } from '../auth/api-error';

export function OrgSettingsPage() {
  const { orgSlug = '' } = useParams();
  const navigate = useNavigate();
  const utils = trpc.useUtils();
  const orgQuery = trpc.organization.get.useQuery({ organizationSlug: orgSlug });
  const membersQuery = trpc.organization.listMembers.useQuery({ organizationSlug: orgSlug });
  const role = orgQuery.data?.role;
  const canManage = role === 'owner' || role === 'admin';
  const invitationsQuery = trpc.invitation.list.useQuery(
    { organizationSlug: orgSlug },
    { enabled: canManage },
  );
  const updateOrg = trpc.organization.update.useMutation();
  const updateRole = trpc.organization.updateMemberRole.useMutation();
  const removeMember = trpc.organization.removeMember.useMutation();
  const leaveOrg = trpc.organization.leave.useMutation();
  const transferOwnership = trpc.organization.transferOwnership.useMutation();
  const deleteOrg = trpc.organization.delete.useMutation();
  const createInvitation = trpc.invitation.create.useMutation();
  const resendInvitation = trpc.invitation.resend.useMutation();
  const revokeInvitation = trpc.invitation.revoke.useMutation();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'member'>('member');
  const [inviteMessage, setInviteMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (orgQuery.data) {
      setName(orgQuery.data.name);
      setSlug(orgQuery.data.slug);
    }
  }, [orgQuery.data]);

  async function refresh() {
    await Promise.all([
      orgQuery.refetch(),
      membersQuery.refetch(),
      invitationsQuery.refetch(),
      utils.organization.listMine.invalidate(),
    ]);
  }

  async function onSave(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      const updated = await updateOrg.mutateAsync({ organizationSlug: orgSlug, name, slug });
      await refresh();
      navigate(`/orgs/${updated.slug}/settings`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  if (orgQuery.isLoading) {
    return <LoadingState label="Loading settings..." />;
  }

  if (!orgQuery.data) {
    return <ErrorState message="Organization not found." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organization settings"
        actions={
          <Link className="font-semibold text-link" to={`/orgs/${orgSlug}/billing`}>
            Plan and usage
          </Link>
        }
      />
      <Card>
        <form className="space-y-4" onSubmit={onSave}>
          <Input
            id="settings-name"
            label="Name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            disabled={!canManage}
          />
          <Input
            id="settings-slug"
            label="Slug"
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
            disabled={!canManage}
          />
          {canManage ? <Button type="submit">Save settings</Button> : null}
        </form>
      </Card>

      {canManage ? (
        <Card>
          <h2 className="text-[length:var(--text-section)] font-semibold">Invite a member</h2>
          <form
            className="mt-4 space-y-4"
            onSubmit={async (event: FormEvent) => {
              event.preventDefault();
              setError(null);
              setInviteMessage(null);
              try {
                await createInvitation.mutateAsync({
                  organizationSlug: orgSlug,
                  email: inviteEmail,
                  role: inviteRole,
                });
                setInviteEmail('');
                setInviteRole('member');
                setInviteMessage('Invitation sent.');
                await invitationsQuery.refetch();
              } catch (err) {
                setError(getErrorMessage(err));
              }
            }}
          >
            <Input
              id="invite-email"
              label="Email"
              type="email"
              value={inviteEmail}
              onChange={(event) => setInviteEmail(event.target.value)}
              required
            />
            <Select
              id="invite-role"
              label="Role"
              value={inviteRole}
              onChange={(event) => setInviteRole(event.target.value as 'admin' | 'member')}
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </Select>
            <Button type="submit" disabled={createInvitation.isPending}>
              {createInvitation.isPending ? 'Sending invitation...' : 'Send invitation'}
            </Button>
            {inviteMessage ? <p className="text-muted">{inviteMessage}</p> : null}
          </form>
        </Card>
      ) : null}

      {canManage ? (
        <Card>
          <h2 className="text-[length:var(--text-section)] font-semibold">Pending invitations</h2>
          <div className="mt-4 space-y-3">
            {invitationsQuery.data?.length ? (
              invitationsQuery.data.map((invitation) => (
                <div
                  key={invitation.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-control)] border border-border px-4 py-3"
                >
                  <div>
                    <p className="font-semibold">{invitation.email}</p>
                    <p className="text-[length:var(--text-chip)] text-muted">
                      {invitation.role} · expires{' '}
                      {new Date(invitation.expiresAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      type="button"
                      onClick={async () => {
                        setError(null);
                        try {
                          await resendInvitation.mutateAsync({
                            organizationSlug: orgSlug,
                            invitationId: invitation.id,
                          });
                          setInviteMessage('Invitation resent.');
                          await invitationsQuery.refetch();
                        } catch (err) {
                          setError(getErrorMessage(err));
                        }
                      }}
                    >
                      Resend
                    </Button>
                    <Button
                      variant="danger"
                      type="button"
                      onClick={async () => {
                        setError(null);
                        try {
                          await revokeInvitation.mutateAsync({
                            organizationSlug: orgSlug,
                            invitationId: invitation.id,
                          });
                          await invitationsQuery.refetch();
                        } catch (err) {
                          setError(getErrorMessage(err));
                        }
                      }}
                    >
                      Revoke
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState title="No pending invitations." />
            )}
          </div>
        </Card>
      ) : null}

      <Card>
        <h2 className="text-[length:var(--text-section)] font-semibold">Members</h2>
        <div className="mt-4 space-y-3">
          {membersQuery.data?.map((member) => (
            <div
              key={member.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-control)] border border-border px-4 py-3"
            >
              <div>
                <p className="font-semibold">{member.user.name}</p>
                <p className="text-[length:var(--text-chip)] text-muted">
                  {member.user.email} · {member.role}
                </p>
              </div>
              {canManage && member.role !== 'owner' ? (
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={async () => {
                      await updateRole.mutateAsync({
                        organizationSlug: orgSlug,
                        userId: member.userId,
                        role: member.role === 'admin' ? 'member' : 'admin',
                      });
                      await refresh();
                    }}
                  >
                    {member.role === 'admin' ? 'Make member' : 'Make admin'}
                  </Button>
                  {role === 'owner' || member.role === 'member' ? (
                    <Button
                      variant="danger"
                      type="button"
                      onClick={async () => {
                        await removeMember.mutateAsync({
                          organizationSlug: orgSlug,
                          userId: member.userId,
                        });
                        await refresh();
                      }}
                    >
                      Remove
                    </Button>
                  ) : null}
                  {role === 'owner' ? (
                    <Button
                      variant="secondary"
                      type="button"
                      onClick={async () => {
                        if (!window.confirm('Transfer ownership to this member?')) return;
                        await transferOwnership.mutateAsync({
                          organizationSlug: orgSlug,
                          userId: member.userId,
                        });
                        await refresh();
                      }}
                    >
                      Transfer ownership
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </Card>

      <Card>
        {role !== 'owner' ? (
          <Button
            variant="danger"
            type="button"
            onClick={async () => {
              if (!window.confirm('Leave this organization?')) return;
              await leaveOrg.mutateAsync({ organizationSlug: orgSlug });
              navigate('/orgs');
            }}
          >
            Leave organization
          </Button>
        ) : (
          <Button
            variant="danger"
            type="button"
            onClick={async () => {
              if (!window.confirm('Delete this organization?')) return;
              try {
                await deleteOrg.mutateAsync({ organizationSlug: orgSlug });
                navigate('/orgs');
              } catch (err) {
                setError(getErrorMessage(err));
              }
            }}
          >
            Delete organization
          </Button>
        )}
      </Card>
      {error ? <ErrorState message={error} /> : null}
    </div>
  );
}
