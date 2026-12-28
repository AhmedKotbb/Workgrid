import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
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
  const projectTeamsQuery = trpc.team.listForProject.useQuery({ organizationSlug: orgSlug, projectId });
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
        projectQuery.data.deadline ? new Date(projectQuery.data.deadline).toISOString().slice(0, 10) : '',
      );
    }
  }, [projectQuery.data]);

  if (projectQuery.isLoading || orgQuery.isLoading) {
    return <p>Loading project...</p>;
  }

  if (projectQuery.error || !projectQuery.data) {
    return <p className="text-red-600">Project not found.</p>;
  }

  const project = projectQuery.data;
  const role = orgQuery.data?.role;
  const canManage =
    role === 'owner' || role === 'admin' || project.createdByUserId === user?.id;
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
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold">{project.name}</h1>
      {canManage && !project.isArchived ? (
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
          <label className="block text-sm font-medium">
            Status
            <select
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              value={status}
              onChange={(event) => setStatus(event.target.value as (typeof statuses)[number])}
            >
              {statuses.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Priority
            <select
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              value={priority}
              onChange={(event) => setPriority(event.target.value as (typeof priorities)[number])}
            >
              {priorities.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Deadline
            <input
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              type="date"
              value={deadline}
              onChange={(event) => setDeadline(event.target.value)}
            />
          </label>
          {message ? <p className="text-sm text-slate-600">{message}</p> : null}
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button className="rounded-md bg-slate-900 px-4 py-2 text-white" type="submit">
            Save project
          </button>
        </form>
      ) : (
        <>
          <p className="mt-2 text-slate-600">{project.description || 'No description yet.'}</p>
          <p className="mt-3 text-sm text-slate-500">
            {project.status} · {project.priority}
          </p>
        </>
      )}
      <div className="mt-8">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">{view === 'board' ? 'Board' : 'List'}</h2>
          <div className="flex gap-2 text-sm">
            <button
              type="button"
              className={view === 'board' ? 'font-semibold underline' : 'underline'}
              onClick={() => setView('board')}
            >
              Board
            </button>
            <button
              type="button"
              className={view === 'list' ? 'font-semibold underline' : 'underline'}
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
            className="mt-4 flex gap-2"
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
            <input
              className="flex-1 rounded-md border border-slate-300 px-3 py-2"
              value={taskTitle}
              onChange={(event) => setTaskTitle(event.target.value)}
              placeholder="Task title"
              required
            />
            <button className="rounded-md bg-slate-900 px-4 py-2 text-white" type="submit">
              Add task
            </button>
          </form>
        ) : null}
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold">Labels</h2>
        <div className="mt-3 space-y-2">
          {labelsQuery.data?.map((label) => (
            <div
              key={label.id}
              className="flex items-center justify-between rounded-md border border-slate-200 px-4 py-3"
            >
              <p className="font-medium" style={{ color: label.color }}>
                {label.name}
              </p>
              {!project.isArchived ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="text-sm underline"
                    onClick={async () => {
                      const name = window.prompt('Label name', label.name);
                      if (!name) return;
                      setError(null);
                      try {
                        await updateLabel.mutateAsync({
                          organizationSlug: orgSlug,
                          labelId: label.id,
                          name,
                        });
                        await labelsQuery.refetch();
                      } catch (err) {
                        setError(getErrorMessage(err));
                      }
                    }}
                  >
                    Rename
                  </button>
                  <button
                    type="button"
                    className="text-sm text-red-600 underline"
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
                  </button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
        {!project.isArchived ? (
          <form
            className="mt-4 flex gap-2"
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
            <input
              className="flex-1 rounded-md border border-slate-300 px-3 py-2"
              value={labelName}
              onChange={(event) => setLabelName(event.target.value)}
              placeholder="Label name"
              required
            />
            <input
              className="h-10 w-14 rounded-md border border-slate-300"
              type="color"
              value={labelColor}
              onChange={(event) => setLabelColor(event.target.value)}
            />
            <button className="rounded-md bg-slate-900 px-4 py-2 text-white" type="submit">
              Add label
            </button>
          </form>
        ) : null}
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold">Project members</h2>
        <div className="mt-3 space-y-2">
          {membersQuery.data?.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between rounded-md border border-slate-200 px-4 py-3"
            >
              <div>
                <p className="font-medium">{member.user.name}</p>
                <p className="text-sm text-slate-500">{member.user.email}</p>
              </div>
              {canManage && !project.isArchived ? (
                <button
                  type="button"
                  className="text-sm text-red-600 underline"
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
                </button>
              ) : null}
            </div>
          ))}
        </div>
        {canManage && !project.isArchived ? (
          <form
            className="mt-4 flex gap-2"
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
            <select
              className="flex-1 rounded-md border border-slate-300 px-3 py-2"
              value={memberUserId}
              onChange={(event) => setMemberUserId(event.target.value)}
              required
            >
              <option value="">Add organization member</option>
              {orgMembersQuery.data
                ?.filter(
                  (member) => !membersQuery.data?.some((projectMember) => projectMember.userId === member.userId),
                )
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
      </div>
      <div className="mt-8">
        <h2 className="text-xl font-semibold">Assigned teams</h2>
        <div className="mt-3 space-y-2">
          {projectTeamsQuery.data?.length ? (
            projectTeamsQuery.data.map((team) => (
              <div
                key={team.id}
                className="flex items-center justify-between rounded-md border border-slate-200 px-4 py-3"
              >
                <Link className="font-medium underline" to={`/orgs/${orgSlug}/teams/${team.id}`}>
                  {team.name}
                </Link>
                {canManageTeams && !project.isArchived ? (
                  <button
                    type="button"
                    className="text-sm text-red-600 underline"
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
                  </button>
                ) : null}
              </div>
            ))
          ) : (
            <p className="text-slate-600">No teams assigned.</p>
          )}
        </div>
        {canManageTeams && !project.isArchived ? (
          <form
            className="mt-4 flex gap-2"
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
            <select
              className="flex-1 rounded-md border border-slate-300 px-3 py-2"
              value={teamId}
              onChange={(event) => setTeamId(event.target.value)}
              required
            >
              <option value="">Assign a team</option>
              {teamsQuery.data
                ?.filter((team) => !projectTeamsQuery.data?.some((assigned) => assigned.id === team.id))
                .map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
            </select>
            <button className="rounded-md bg-slate-900 px-4 py-2 text-white" type="submit">
              Assign
            </button>
          </form>
        ) : null}
      </div>
      <div className="mt-6 flex gap-4 text-sm">
        {canManage && !project.isArchived ? (
          <button
            type="button"
            className="underline"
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
          </button>
        ) : null}
        {canManage && project.isArchived ? (
          <button
            type="button"
            className="underline"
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
          </button>
        ) : null}
        {(role === 'owner' || role === 'admin') && project.isArchived ? (
          <button
            type="button"
            className="text-red-600 underline"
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
          </button>
        ) : null}
      </div>
      {project.isArchived ? <p className="mt-3 text-sm text-amber-800">This project is archived and read-only.</p> : null}
      <Link className="mt-6 inline-block text-sm underline" to={`/orgs/${orgSlug}/projects`}>
        Back to projects
      </Link>
    </section>
  );
}
