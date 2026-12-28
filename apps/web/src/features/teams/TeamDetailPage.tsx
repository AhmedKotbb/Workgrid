import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { trpc } from '../../lib/trpc';
import { getErrorMessage } from '../auth/api-error';

export function TeamDetailPage() {
  const { orgSlug = '', teamId = '' } = useParams();
  const navigate = useNavigate();
  const orgQuery = trpc.organization.get.useQuery({ organizationSlug: orgSlug });
  const teamQuery = trpc.team.get.useQuery({ organizationSlug: orgSlug, teamId });
  const orgMembersQuery = trpc.organization.listMembers.useQuery({ organizationSlug: orgSlug });
  const updateTeam = trpc.team.update.useMutation();
  const deleteTeam = trpc.team.delete.useMutation();
  const addMember = trpc.team.addMember.useMutation();
  const removeMember = trpc.team.removeMember.useMutation();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [memberUserId, setMemberUserId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (teamQuery.data) {
      setName(teamQuery.data.name);
      setDescription(teamQuery.data.description ?? '');
    }
  }, [teamQuery.data]);

  if (teamQuery.isLoading || orgQuery.isLoading) {
    return <p>Loading team...</p>;
  }

  if (teamQuery.error || !teamQuery.data) {
    return <p className="text-red-600">Team not found.</p>;
  }

  const team = teamQuery.data;
  const role = orgQuery.data?.role;
  const canManage = role === 'owner' || role === 'admin';

  async function onSave(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await updateTeam.mutateAsync({
        organizationSlug: orgSlug,
        teamId,
        name,
        description: description || null,
      });
      await teamQuery.refetch();
      setMessage('Team updated.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold">{team.name}</h1>
      {canManage ? (
        <form className="mt-4 space-y-4" onSubmit={onSave}>
          <label className="block text-sm font-medium">
            Name
            <input
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>
          <label className="block text-sm font-medium">
            Description
            <textarea
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>
          {message ? <p className="text-sm text-slate-600">{message}</p> : null}
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button className="rounded-md bg-slate-900 px-4 py-2 text-white" type="submit">
            Save team
          </button>
        </form>
      ) : (
        <p className="mt-2 text-slate-600">{team.description || 'No description yet.'}</p>
      )}

      <div className="mt-8">
        <h2 className="text-xl font-semibold">Team members</h2>
        <div className="mt-3 space-y-2">
          {team.members.length ? (
            team.members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between rounded-md border border-slate-200 px-4 py-3"
              >
                <div>
                  <p className="font-medium">{member.user.name}</p>
                  <p className="text-sm text-slate-500">{member.user.email}</p>
                </div>
                {canManage ? (
                  <button
                    type="button"
                    className="text-sm text-red-600 underline"
                    onClick={async () => {
                      setError(null);
                      try {
                        await removeMember.mutateAsync({
                          organizationSlug: orgSlug,
                          teamId,
                          userId: member.userId,
                        });
                        await teamQuery.refetch();
                      } catch (err) {
                        setError(getErrorMessage(err));
                      }
                    }}
                  >
                    Remove
                  </button>
                ) : null}
              </div>
            ))
          ) : (
            <p className="text-slate-600">No team members yet.</p>
          )}
        </div>
        {canManage ? (
          <form
            className="mt-4 flex gap-2"
            onSubmit={async (event) => {
              event.preventDefault();
              setError(null);
              try {
                await addMember.mutateAsync({
                  organizationSlug: orgSlug,
                  teamId,
                  userId: memberUserId,
                });
                setMemberUserId('');
                await teamQuery.refetch();
              } catch (err) {
                setError(getErrorMessage(err));
              }
            }}
          >
            <select
              className="flex-1 rounded-md border border-slate-300 px-3 py-2"
              value={memberUserId}
              onChange={(event) => setMemberUserId(event.target.value)}
              required
            >
              <option value="">Add organization member</option>
              {orgMembersQuery.data
                ?.filter((member) => !team.members.some((teamMember) => teamMember.userId === member.userId))
                .map((member) => (
                  <option key={member.userId} value={member.userId}>
                    {member.user.name}
                  </option>
                ))}
            </select>
            <button className="rounded-md bg-slate-900 px-4 py-2 text-white" type="submit">
              Add
            </button>
          </form>
        ) : null}
        {error && !canManage ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
        {error && canManage && !message ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
      </div>

      {canManage ? (
        <button
          type="button"
          className="mt-6 text-sm text-red-600 underline"
          onClick={async () => {
            if (!window.confirm('Delete this team?')) return;
            setError(null);
            try {
              await deleteTeam.mutateAsync({ organizationSlug: orgSlug, teamId });
              navigate(`/orgs/${orgSlug}/teams`);
            } catch (err) {
              setError(getErrorMessage(err));
            }
          }}
        >
          Delete team
        </button>
      ) : null}

      <Link className="mt-6 inline-block text-sm underline" to={`/orgs/${orgSlug}/teams`}>
        Back to teams
      </Link>
    </section>
  );
}
