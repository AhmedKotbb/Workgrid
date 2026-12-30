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
import { useAuth } from '../auth/AuthProvider';
import { KanbanBoard } from './components/KanbanBoard';
import { TaskListView } from './components/TaskListView';

const statuses = ['planning', 'active', 'on_hold', 'completed'] as const;
const priorities = ['low', 'medium', 'high', 'urgent'] as const;

export function ProjectDetailPage() {
  const { orgSlug = '', projectId = '' } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const orgQuery = trpc.organization.get.useQuery({ organizationSlug: orgSlug });
  const projectQuery = trpc.project.get.useQuery({ organizationSlug: orgSlug, projectId });
  const tasksQuery = trpc.task.listByProject.useQuery({ organizationSlug: orgSlug, projectId });
  const createTask = trpc.task.create.useMutation();
  const labelsQuery = trpc.label.list.useQuery({ organizationSlug: orgSlug, projectId });
  const createLabel = trpc.label.create.useMutation();
  const updateLabel = trpc.label.update.useMutation();
  const deleteLabel = trpc.label.delete.useMutation();
  const [taskTitle, setTaskTitle] = useState('');
  const [labelName, setLabelName] = useState('');
  const [labelColor, setLabelColor] = useState('#64748b');
  const updateProject = trpc.project.update.useMutation();
  const membersQuery = trpc.project.listMembers.useQuery({ organizationSlug: orgSlug, projectId });
  const orgMembersQuery = trpc.organization.listMembers.useQuery({ organizationSlug: orgSlug });
  const addMember = trpc.project.addMember.useMutation();
  const removeMember = trpc.project.removeMember.useMutation();
  const archiveProject = trpc.project.archive.useMutation();
  const restoreProject = trpc.project.restore.useMutation();
  const deleteProject = trpc.project.delete.useMutation();
  const teamsQuery = trpc.team.list.useQuery({ organizationSlug: orgSlug });
  const projectTeamsQuery = trpc.team.listForProject.useQuery({
    organizationSlug: orgSlug,
    projectId,
  });
  const assignTeam = trpc.team.assignToProject.useMutation();
  const unassignTeam = trpc.team.unassignFromProject.useMutation();
  const [memberUserId, setMemberUserId] = useState('');
  const [teamId, setTeamId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<(typeof statuses)[number]>('planning');
  const [priority, setPriority] = useState<(typeof priorities)[number]>('medium');
  const [deadline, setDeadline] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [view, setView] = useState<'board' | 'list'>('board');
  const utils = trpc.useUtils();

  useEffect(() => {
    if (projectQuery.data) {
      setName(projectQuery.data.name);
      setDescription(projectQuery.data.description ?? '');
      setStatus(projectQuery.data.status);
      setPriority(projectQuery.data.priority);
      setDeadline(
        projectQuery.data.deadline
          ? new Date(projectQuery.data.deadline).toISOString().slice(0, 10)
          : '',
      );
    }
  }, [projectQuery.data]);

  if (projectQuery.isLoading || orgQuery.isLoading) {
    return <LoadingState label="Loading project..." />;
  }

  if (projectQuery.error || !projectQuery.data) {
    return <ErrorState message="Project not found." />;
  }

  const project = projectQuery.data;
  const role = orgQuery.data?.role;
  const canManage = role === 'owner' || role === 'admin' || project.createdByUserId === user?.id;
  const canManageTeams = role === 'owner' || role === 'admin';

  async function onSave(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await updateProject.mutateAsync({
        organizationSlug: orgSlug,
        projectId,
        name,
        description: description || null,
        status,
        priority,
        deadline: deadline ? new Date(deadline) : null,
      });
      await projectQuery.refetch();
      setMessage('Project updated.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title={project.name} />
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[13px] font-medium">{view === 'board' ? 'Board' : 'List'}</h2>
          <div className="flex rounded-[8px] bg-hover p-0.5">
            <button
              type="button"
              className={`h-7 rounded-[6px] px-2.5 text-[12px] font-medium ${
                view === 'board' ? 'bg-raised text-foreground' : 'text-muted'
              }`}
              onClick={() => setView('board')}
            >
              Board
            </button>
            <button
              type="button"
              className={`h-7 rounded-[6px] px-2.5 text-[12px] font-medium ${
                view === 'list' ? 'bg-raised text-foreground' : 'text-muted'
              }`}
              onClick={() => setView('list')}
            >
              List
            </button>
          </div>
        </div>
        <div className="mt-3">
          {view === 'board' ? (
            <KanbanBoard orgSlug={orgSlug} projectId={projectId} readOnly={project.isArchived} />
          ) : (
            <TaskListView orgSlug={orgSlug} projectId={projectId} readOnly={project.isArchived} />
          )}
        </div>
        {!project.isArchived ? (
          <form
            className="mt-4 flex flex-wrap gap-2"
            onSubmit={async (event) => {
              event.preventDefault();
              setError(null);
              try {
                await createTask.mutateAsync({
                  organizationSlug: orgSlug,
                  projectId,
                  title: taskTitle,
                });
                setTaskTitle('');
                await tasksQuery.refetch();
                await utils.task.listByProject.invalidate();
              } catch (err) {
                setError(getErrorMessage(err));
              }
            }}
          >
            <div className="min-w-56 flex-1">
              <Input
                value={taskTitle}
                onChange={(event) => setTaskTitle(event.target.value)}
                placeholder="Task title"
                required
              />
            </div>
            <Button type="submit">Add task</Button>
          </form>
        ) : null}
      </Card>

      <Card>
        {canManage && !project.isArchived ? (
          <form className="space-y-4" onSubmit={onSave}>
            <Input
              id="project-detail-name"
              label="Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
            <Textarea
              id="project-detail-description"
              label="Description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <Select
              id="project-detail-status"
              label="Status"
              value={status}
              onChange={(event) => setStatus(event.target.value as (typeof statuses)[number])}
            >
              {statuses.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
            <Select
              id="project-detail-priority"
              label="Priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value as (typeof priorities)[number])}
            >
              {priorities.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
            <Input
              id="project-detail-deadline"
              label="Deadline"
              type="date"
              value={deadline}
              onChange={(event) => setDeadline(event.target.value)}
            />
            {message ? <p className="text-muted">{message}</p> : null}
            {error ? <ErrorState message={error} /> : null}
            <Button type="submit">Save project</Button>
          </form>
        ) : (
          <>
            <p className="text-muted">{project.description || 'No description yet.'}</p>
            <p className="mt-3 text-muted">
              {project.status} · {project.priority}
            </p>
          </>
        )}
      </Card>

      <Card>
        <h2 className="text-[13px] font-medium">Labels</h2>
        <div className="mt-3 space-y-2">
          {labelsQuery.data?.map((label) => (
            <div
              key={label.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-control)] border border-border px-4 py-3"
            >
              <p className="font-semibold" style={{ color: label.color }}>
                {label.name}
              </p>
              {!project.isArchived ? (
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={async () => {
                      const nextName = window.prompt('Label name', label.name);
                      if (!nextName) return;
                      setError(null);
                      try {
                        await updateLabel.mutateAsync({
                          organizationSlug: orgSlug,
                          labelId: label.id,
                          name: nextName,
                        });
                        await labelsQuery.refetch();
                      } catch (err) {
                        setError(getErrorMessage(err));
                      }
                    }}
                  >
                    Rename
                  </Button>
                  <Button
                    variant="danger"
                    type="button"
                    onClick={async () => {
                      setError(null);
                      try {
                        await deleteLabel.mutateAsync({
                          organizationSlug: orgSlug,
                          labelId: label.id,
                        });
                        await labelsQuery.refetch();
                      } catch (err) {
                        setError(getErrorMessage(err));
                      }
                    }}
                  >
                    Delete
                  </Button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
        {!project.isArchived ? (
          <form
            className="mt-4 flex flex-wrap gap-2"
            onSubmit={async (event) => {
              event.preventDefault();
              setError(null);
              try {
                await createLabel.mutateAsync({
                  organizationSlug: orgSlug,
                  projectId,
                  name: labelName,
                  color: labelColor,
                });
                setLabelName('');
                await labelsQuery.refetch();
              } catch (err) {
                setError(getErrorMessage(err));
              }
            }}
          >
            <div className="min-w-56 flex-1">
              <Input
                value={labelName}
                onChange={(event) => setLabelName(event.target.value)}
                placeholder="Label name"
                required
              />
            </div>
            <input
              className="h-[var(--touch-min)] w-14 rounded-[var(--radius-control)] border border-border bg-surface"
              type="color"
              value={labelColor}
              onChange={(event) => setLabelColor(event.target.value)}
              aria-label="Label color"
            />
            <Button type="submit">Add label</Button>
          </form>
        ) : null}
      </Card>

      <Card>
        <h2 className="text-[13px] font-medium">Project members</h2>
        <div className="mt-3 space-y-2">
          {membersQuery.data?.map((member) => (
            <div
              key={member.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-control)] border border-border px-4 py-3"
            >
              <div>
                <p className="font-semibold">{member.user.name}</p>
                <p className="text-[length:var(--text-chip)] text-muted">{member.user.email}</p>
              </div>
              {canManage && !project.isArchived ? (
                <Button
                  variant="danger"
                  type="button"
                  onClick={async () => {
                    setError(null);
                    try {
                      await removeMember.mutateAsync({
                        organizationSlug: orgSlug,
                        projectId,
                        userId: member.userId,
                      });
                      await membersQuery.refetch();
                    } catch (err) {
                      setError(getErrorMessage(err));
                    }
                  }}
                >
                  Remove
                </Button>
              ) : null}
            </div>
          ))}
        </div>
        {canManage && !project.isArchived ? (
          <form
            className="mt-4 flex flex-wrap gap-2"
            onSubmit={async (event) => {
              event.preventDefault();
              setError(null);
              try {
                await addMember.mutateAsync({
                  organizationSlug: orgSlug,
                  projectId,
                  userId: memberUserId,
                });
                setMemberUserId('');
                await membersQuery.refetch();
              } catch (err) {
                setError(getErrorMessage(err));
              }
            }}
          >
            <div className="min-w-56 flex-1">
              <Select
                value={memberUserId}
                onChange={(event) => setMemberUserId(event.target.value)}
                required
              >
                <option value="">Add organization member</option>
                {orgMembersQuery.data
                  ?.filter(
                    (member) =>
                      !membersQuery.data?.some(
                        (projectMember) => projectMember.userId === member.userId,
                      ),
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
      </Card>

      <Card>
        <h2 className="text-[13px] font-medium">Assigned teams</h2>
        <div className="mt-3 space-y-2">
          {projectTeamsQuery.data?.length ? (
            projectTeamsQuery.data.map((team) => (
              <div
                key={team.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-control)] border border-border px-4 py-3"
              >
                <Link className="font-semibold text-link" to={`/orgs/${orgSlug}/teams/${team.id}`}>
                  {team.name}
                </Link>
                {canManageTeams && !project.isArchived ? (
                  <Button
                    variant="danger"
                    type="button"
                    onClick={async () => {
                      setError(null);
                      try {
                        await unassignTeam.mutateAsync({
                          organizationSlug: orgSlug,
                          projectId,
                          teamId: team.id,
                        });
                        await projectTeamsQuery.refetch();
                      } catch (err) {
                        setError(getErrorMessage(err));
                      }
                    }}
                  >
                    Unassign
                  </Button>
                ) : null}
              </div>
            ))
          ) : (
            <EmptyState title="No teams assigned." />
          )}
        </div>
        {canManageTeams && !project.isArchived ? (
          <form
            className="mt-4 flex flex-wrap gap-2"
            onSubmit={async (event) => {
              event.preventDefault();
              setError(null);
              try {
                await assignTeam.mutateAsync({
                  organizationSlug: orgSlug,
                  projectId,
                  teamId,
                });
                setTeamId('');
                await projectTeamsQuery.refetch();
                await membersQuery.refetch();
              } catch (err) {
                setError(getErrorMessage(err));
              }
            }}
          >
            <div className="min-w-56 flex-1">
              <Select value={teamId} onChange={(event) => setTeamId(event.target.value)} required>
                <option value="">Assign a team</option>
                {teamsQuery.data
                  ?.filter(
                    (team) => !projectTeamsQuery.data?.some((assigned) => assigned.id === team.id),
                  )
                  .map((team) => (
                    <option key={team.id} value={team.id}>
                      {team.name}
                    </option>
                  ))}
              </Select>
            </div>
            <Button type="submit">Assign</Button>
          </form>
        ) : null}
      </Card>

      <div className="flex flex-wrap gap-3">
        {canManage && !project.isArchived ? (
          <Button
            variant="secondary"
            type="button"
            onClick={async () => {
              setError(null);
              try {
                await archiveProject.mutateAsync({ organizationSlug: orgSlug, projectId });
                await projectQuery.refetch();
              } catch (err) {
                setError(getErrorMessage(err));
              }
            }}
          >
            Archive project
          </Button>
        ) : null}
        {canManage && project.isArchived ? (
          <Button
            variant="secondary"
            type="button"
            onClick={async () => {
              setError(null);
              try {
                await restoreProject.mutateAsync({ organizationSlug: orgSlug, projectId });
                await projectQuery.refetch();
              } catch (err) {
                setError(getErrorMessage(err));
              }
            }}
          >
            Restore project
          </Button>
        ) : null}
        {(role === 'owner' || role === 'admin') && project.isArchived ? (
          <Button
            variant="danger"
            type="button"
            onClick={async () => {
              if (!window.confirm('Permanently delete this project?')) return;
              setError(null);
              try {
                await deleteProject.mutateAsync({ organizationSlug: orgSlug, projectId });
                navigate(`/orgs/${orgSlug}/projects`);
              } catch (err) {
                setError(getErrorMessage(err));
              }
            }}
          >
            Delete project
          </Button>
        ) : null}
      </div>
      {project.isArchived ? (
        <p className="text-warning">This project is archived and read-only.</p>
      ) : null}
      <Link className="inline-block font-semibold text-link" to={`/orgs/${orgSlug}/projects`}>
        Back to projects
      </Link>
    </div>
  );
}
