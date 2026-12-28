import { FormEvent, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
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
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Teams</h1>
        <div className="mt-4 space-y-2">
          {teamsQuery.data?.length ? (
            teamsQuery.data.map((team) => (
              <Link
                key={team.id}
                to={`/orgs/${orgSlug}/teams/${team.id}`}
                className="block rounded-md border border-slate-200 px-4 py-3 hover:bg-slate-50"
              >
                <p className="font-medium">{team.name}</p>
                <p className="text-sm text-slate-500">{team.description || 'No description yet.'}</p>
              </Link>
            ))
          ) : (
            <p className="text-slate-600">No teams yet.</p>
          )}
        </div>
      </section>

      {canManage ? (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Create team</h2>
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
            <label className="block text-sm font-medium">
              Description
              <textarea
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <button className="rounded-md bg-slate-900 px-4 py-2 text-white" type="submit">
              Create team
            </button>
          </form>
        </section>
      ) : teamsQuery.error ? (
        <p className="text-sm text-red-600">{getErrorMessage(teamsQuery.error)}</p>
      ) : null}
    </div>
  );
}
