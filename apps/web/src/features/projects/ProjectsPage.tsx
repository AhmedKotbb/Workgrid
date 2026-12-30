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
    <div className="space-y-5">
      <PageHeader title="Projects" />
      <div className="overflow-hidden rounded-[8px] border border-border">
        {projectsQuery.data?.length ? (
          projectsQuery.data.map((project) => (
            <Link
              key={project.id}
              to={`/orgs/${orgSlug}/projects/${project.id}`}
              className="flex h-10 items-center justify-between gap-3 border-b border-border px-3 last:border-b-0 hover:bg-hover"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="size-2 rounded-[2px] bg-accent" aria-hidden="true" />
                <span className="truncate text-[13px] font-medium">{project.name}</span>
              </span>
              <span className="text-[12px] text-muted">
                {project.status} · {project.priority}
              </span>
            </Link>
          ))
        ) : (
          <EmptyState title="No projects yet." />
        )}
      </div>

      <Card>
        <h2 className="text-[13px] font-medium">Archived projects</h2>
        <div className="mt-3 overflow-hidden rounded-[8px] border border-border">
          {archivedQuery.data?.length ? (
            archivedQuery.data.map((project) => (
              <Link
                key={project.id}
                to={`/orgs/${orgSlug}/projects/${project.id}`}
                className="flex h-10 items-center justify-between gap-3 border-b border-border px-3 last:border-b-0 hover:bg-hover"
              >
                <span className="truncate text-[13px] font-medium">{project.name}</span>
                <span className="text-[12px] text-muted">Archived</span>
              </Link>
            ))
          ) : (
            <EmptyState title="No archived projects." />
          )}
        </div>
      </Card>

      <Card>
        <h2 className="text-[13px] font-medium">Create project</h2>
        <form className="mt-3 space-y-3" onSubmit={onCreate}>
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
