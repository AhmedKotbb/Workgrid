import { FormEvent, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { Input, Textarea } from '../../components/Input';
import { PageHeader } from '../../components/PageHeader';
import { trpc } from '../../lib/trpc';
import { getErrorMessage } from '../auth/api-error';

export function TeamsPage() {
  const { orgSlug = '' } = useParams();
  const navigate = useNavigate();
  const orgQuery = trpc.organization.get.useQuery({ organizationSlug: orgSlug });
  const teamsQuery = trpc.team.list.useQuery({ organizationSlug: orgSlug });
  const createTeam = trpc.team.create.useMutation();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const role = orgQuery.data?.role;
  const canManage = role === 'owner' || role === 'admin';

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      const team = await createTeam.mutateAsync({
        organizationSlug: orgSlug,
        name,
        description: description || undefined,
      });
      navigate(`/orgs/${orgSlug}/teams/${team.id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Teams" />
      <div className="overflow-hidden rounded-[8px] border border-border">
        {teamsQuery.data?.length ? (
          teamsQuery.data.map((team) => (
            <Link
              key={team.id}
              to={`/orgs/${orgSlug}/teams/${team.id}`}
              className="flex min-h-10 items-center justify-between gap-3 border-b border-border px-3 py-2 last:border-b-0 hover:bg-hover"
            >
              <span className="truncate text-[13px] font-medium">{team.name}</span>
              <span className="truncate text-[12px] text-muted">
                {team.description || 'No description yet.'}
              </span>
            </Link>
          ))
        ) : (
          <EmptyState title="No teams yet." />
        )}
      </div>

      {canManage ? (
        <Card>
          <h2 className="text-[13px] font-medium">Create team</h2>
          <form className="mt-3 space-y-3" onSubmit={onCreate}>
            <Input
              id="team-name"
              label="Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
            <Textarea
              id="team-description"
              label="Description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            {error ? <ErrorState message={error} /> : null}
            <Button type="submit">Create team</Button>
          </form>
        </Card>
      ) : teamsQuery.error ? (
        <ErrorState message={getErrorMessage(teamsQuery.error)} />
      ) : null}
    </div>
  );
}
