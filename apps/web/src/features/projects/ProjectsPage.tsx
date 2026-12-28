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
      <PageHeader title="Projects" />
      <Card>
        <div className="space-y-2">
          {projectsQuery.data?.length ? (
            projectsQuery.data.map((project) => (
              <Link
                key={project.id}
                to={`/orgs/${orgSlug}/projects/${project.id}`}
                className="flex min-h-[var(--touch-min)] flex-col justify-center rounded-[var(--radius-control)] border border-border px-4 py-3 hover:bg-accent-soft"
              >
                <p className="font-semibold">{project.name}</p>
                <p className="text-[length:var(--text-chip)] text-muted">
                  {project.status} · {project.priority}
                </p>
              </Link>
            ))
          ) : (
            <EmptyState title="No projects yet." />
          )}
        </div>
      </Card>

      <Card>
        <h2 className="text-[length:var(--text-section)] font-semibold">Archived projects</h2>
        <div className="mt-4 space-y-2">
          {archivedQuery.data?.length ? (
            archivedQuery.data.map((project) => (
              <Link
                key={project.id}
                to={`/orgs/${orgSlug}/projects/${project.id}`}
                className="flex min-h-[var(--touch-min)] flex-col justify-center rounded-[var(--radius-control)] border border-border px-4 py-3 hover:bg-accent-soft"
              >
                <p className="font-semibold">{project.name}</p>
                <p className="text-[length:var(--text-chip)] text-muted">Archived</p>
              </Link>
            ))
          ) : (
            <EmptyState title="No archived projects." />
          )}
        </div>
      </Card>

      <Card>
        <h2 className="text-[length:var(--text-section)] font-semibold">Create project</h2>
        <form className="mt-4 space-y-4" onSubmit={onCreate}>
          <Input
            id="project-name"
            label="Name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
          <Textarea
            id="project-description"
            label="Description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
          {error ? <ErrorState message={error} /> : null}
          <Button type="submit">Create project</Button>
        </form>
      </Card>
    </div>
  );
}
