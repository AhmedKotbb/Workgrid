import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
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
    return <p>Loading settings...</p>;
  }

  if (!orgQuery.data) {
    return <p className="text-red-600">Organization not found.</p>;
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Organization settings</h1>
        <Link className="mt-2 inline-block text-sm underline" to={`/orgs/${orgSlug}/billing`}>
          Plan and usage
        </Link>
        <form className="mt-4 space-y-4" onSubmit={onSave}>
          <label className="block text-sm font-medium">
            Name
            <input
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={!canManage}
            />
          </label>
          <label className="block text-sm font-medium">
            Slug
            <input
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              disabled={!canManage}
            />
          </label>
          {canManage ? (
            <button className="rounded-md bg-slate-900 px-4 py-2 text-white" type="submit">
              Save settings
            </button>
          ) : null}
        </form>
      </section>

      {canManage ? (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Invite a member</h2>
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
            <label className="block text-sm font-medium">
              Email
              <input
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                type="email"
                value={inviteEmail}
                onChange={(event) => setInviteEmail(event.target.value)}
                required
              />
            </label>
            <label className="block text-sm font-medium">
              Role
              <select
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                value={inviteRole}
                onChange={(event) => setInviteRole(event.target.value as 'admin' | 'member')}
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <button
              className="rounded-md bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
              type="submit"
              disabled={createInvitation.isPending}
            >
              {createInvitation.isPending ? 'Sending invitation...' : 'Send invitation'}
            </button>
            {inviteMessage ? <p className="text-sm text-slate-600">{inviteMessage}</p> : null}
          </form>
        </section>
      ) : null}

      {canManage ? (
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
                    <p className="font-medium">{invitation.email}</p>
                    <p className="text-sm text-slate-500">
                      {invitation.role} · expires {new Date(invitation.expiresAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="text-sm underline"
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
                    </button>
                    <button
                      type="button"
                      className="text-sm text-red-600 underline"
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
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-600">No pending invitations.</p>
            )}
          </div>
        </section>
      ) : null}

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Members</h2>
        <div className="mt-4 space-y-3">
          {membersQuery.data?.map((member) => (
            <div key={member.id} className="flex items-center justify-between rounded-md border border-slate-200 px-4 py-3">
              <div>
                <p className="font-medium">{member.user.name}</p>
                <p className="text-sm text-slate-500">
                  {member.user.email} · {member.role}
                </p>
              </div>
              {canManage && member.role !== 'owner' ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="text-sm underline"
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
                  </button>
                  {role === 'owner' || member.role === 'member' ? (
                    <button
                      type="button"
                      className="text-sm text-red-600 underline"
                      onClick={async () => {
                        await removeMember.mutateAsync({
                          organizationSlug: orgSlug,
                          userId: member.userId,
                        });
                        await refresh();
                      }}
                    >
                      Remove
                    </button>
                  ) : null}
                  {role === 'owner' ? (
                    <button
                      type="button"
                      className="text-sm underline"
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
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        {role !== 'owner' ? (
          <button
            type="button"
            className="text-sm text-red-600 underline"
            onClick={async () => {
              if (!window.confirm('Leave this organization?')) return;
              await leaveOrg.mutateAsync({ organizationSlug: orgSlug });
              navigate('/orgs');
            }}
          >
            Leave organization
          </button>
        ) : (
          <button
            type="button"
            className="text-sm text-red-600 underline"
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
          </button>
        )}
      </section>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
