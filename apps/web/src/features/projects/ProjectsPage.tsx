import { FormEvent, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { trpc } from '../../lib/trpc';
import { getErrorMessage } from '../auth/api-error';

export function ProjectsPage() {
  const { orgSlug = '' } = useParams();
  const navigate = useNavigate();
  const projectsQuery = trpc.project.list.useQuery({ organizationSlug: orgSlug });
  const archivedQuery = trpc.project.listArchived.useQuery({ organizationSlug: orgSlug });
  const createProject = trpc.project.create.useMutation();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      const project = await createProject.mutateAsync({
        organizationSlug: orgSlug,
        name,
        description: description || undefined,
      });
      navigate(`/orgs/${orgSlug}/projects/${project.id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Projects</h1>
        <div className="mt-4 space-y-2">
          {projectsQuery.data?.length ? (
            projectsQuery.data.map((project) => (
              <Link
                key={project.id}
                to={`/orgs/${orgSlug}/projects/${project.id}`}
                className="block rounded-md border border-slate-200 px-4 py-3 hover:bg-slate-50"
              >
                <p className="font-medium">{project.name}</p>
                <p className="text-sm text-slate-500">
                  {project.status} · {project.priority}
                </p>
              </Link>
            ))
          ) : (
            <p className="text-slate-600">No projects yet.</p>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Archived projects</h2>
        <div className="mt-4 space-y-2">
          {archivedQuery.data?.length ? (
            archivedQuery.data.map((project) => (
              <Link
                key={project.id}
                to={`/orgs/${orgSlug}/projects/${project.id}`}
                className="block rounded-md border border-slate-200 px-4 py-3 hover:bg-slate-50"
              >
                <p className="font-medium">{project.name}</p>
                <p className="text-sm text-slate-500">Archived</p>
              </Link>
            ))
          ) : (
            <p className="text-slate-600">No archived projects.</p>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Create project</h2>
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
            Create project
          </button>
        </form>
      </section>
    </div>
  );
}
