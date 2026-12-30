import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { Input, Textarea } from '../../components/Input';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import { Select } from '../../components/Select';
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
    return <LoadingState label="Loading team..." />;
  }

  if (teamQuery.error || !teamQuery.data) {
    return <ErrorState message="Team not found." />;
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
    <div className="space-y-6">
      <PageHeader title={team.name} />
      <Card>
        {canManage ? (
          <form className="space-y-4" onSubmit={onSave}>
            <Input
              id="team-detail-name"
              label="Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
            <Textarea
              id="team-detail-description"
              label="Description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            {message ? <p className="text-muted">{message}</p> : null}
            {error ? <ErrorState message={error} /> : null}
            <Button type="submit">Save team</Button>
          </form>
        ) : (
          <p className="text-muted">{team.description || 'No description yet.'}</p>
        )}
      </Card>

      <Card>
        <h2 className="text-[length:var(--text-section)] font-semibold">Team members</h2>
        <div className="mt-3 space-y-2">
          {team.members.length ? (
            team.members.map((member) => (
              <div
                key={member.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-control)] border border-border px-4 py-3"
              >
                <div>
                  <p className="font-semibold">{member.user.name}</p>
                  <p className="text-[length:var(--text-chip)] text-muted">{member.user.email}</p>
                </div>
                {canManage ? (
                  <Button
                    variant="danger"
                    type="button"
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
                  </Button>
                ) : null}
              </div>
            ))
          ) : (
            <EmptyState title="No team members yet." />
          )}
        </div>
        {canManage ? (
          <form
            className="mt-4 flex flex-wrap gap-2"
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
            <div className="min-w-56 flex-1">
              <Select
                id="team-member"
                value={memberUserId}
                onChange={(event) => setMemberUserId(event.target.value)}
                required
              >
                <option value="">Add organization member</option>
                {orgMembersQuery.data
                  ?.filter(
                    (member) =>
                      !team.members.some((teamMember) => teamMember.userId === member.userId),
                  )
                  .map((member) => (
                    <option key={member.userId} value={member.userId}>
                      {member.user.name}
                    </option>
                  ))}
              </Select>
            </div>
            <Button type="submit">Add</Button>
          </form>
        ) : null}
        {error && !canManage ? (
          <div className="mt-3">
            <ErrorState message={error} />
          </div>
        ) : null}
        {error && canManage && !message ? (
          <div className="mt-3">
            <ErrorState message={error} />
          </div>
        ) : null}
      </Card>

      {canManage ? (
        <Button
          variant="danger"
          type="button"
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
        </Button>
      ) : null}

      <Link className="inline-block font-semibold text-link" to={`/orgs/${orgSlug}/teams`}>
        Back to teams
      </Link>
    </div>
  );
}
