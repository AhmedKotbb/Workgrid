import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { trpc } from '../../lib/trpc';
import { getErrorMessage } from '../auth/api-error';

export function TaskDetailPage() {
  const { orgSlug = '', projectId = '', taskId = '' } = useParams();
  const navigate = useNavigate();
  const taskQuery = trpc.task.get.useQuery({ organizationSlug: orgSlug, taskId });
  const updateTask = trpc.task.update.useMutation();
  const assignTask = trpc.task.assign.useMutation();
  const membersQuery = trpc.project.listMembers.useQuery({ organizationSlug: orgSlug, projectId });
  const labelsQuery = trpc.label.list.useQuery({ organizationSlug: orgSlug, projectId });
  const taskLabelsQuery = trpc.label.listForTask.useQuery({ organizationSlug: orgSlug, taskId });
  const addLabel = trpc.task.addLabel.useMutation();
  const removeLabel = trpc.task.removeLabel.useMutation();
  const [labelId, setLabelId] = useState('');
  const createTask = trpc.task.create.useMutation();
  const deleteTask = trpc.task.delete.useMutation();
  const [subtaskTitle, setSubtaskTitle] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'todo' | 'in_progress' | 'in_review' | 'done'>('todo');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [dueDate, setDueDate] = useState('');
  const [assigneeUserId, setAssigneeUserId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (taskQuery.data) {
      setTitle(taskQuery.data.title);
      setDescription(taskQuery.data.description ?? '');
      setStatus(taskQuery.data.status);
      setPriority(taskQuery.data.priority);
      setDueDate(taskQuery.data.dueDate ? new Date(taskQuery.data.dueDate).toISOString().slice(0, 10) : '');
      setAssigneeUserId(taskQuery.data.assigneeUserId ?? '');
    }
  }, [taskQuery.data]);

  if (taskQuery.isLoading) {
    return <p>Loading task...</p>;
  }

  if (taskQuery.error || !taskQuery.data) {
    return <p className="text-red-600">Task not found.</p>;
  }

  async function onSave(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await updateTask.mutateAsync({
        organizationSlug: orgSlug,
        taskId,
        title,
        description: description || null,
        status,
        priority,
        dueDate: dueDate ? new Date(dueDate) : null,
      });
      await assignTask.mutateAsync({
        organizationSlug: orgSlug,
        taskId,
        assigneeUserId: assigneeUserId || null,
      });
      await taskQuery.refetch();
      setMessage('Task updated.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold">{taskQuery.data.title}</h1>
      <form className="mt-4 space-y-4" onSubmit={onSave}>
        <label className="block text-sm font-medium">
          Title
          <input
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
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
            onChange={(event) => setStatus(event.target.value as typeof status)}
          >
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="in_review">In Review</option>
            <option value="done">Done</option>
          </select>
        </label>
        <label className="block text-sm font-medium">
          Priority
          <select
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            value={priority}
            onChange={(event) => setPriority(event.target.value as typeof priority)}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </label>
        <label className="block text-sm font-medium">
          Due date
          <input
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />
        </label>
        <label className="block text-sm font-medium">
          Assignee
          <select
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            value={assigneeUserId}
            onChange={(event) => setAssigneeUserId(event.target.value)}
          >
            <option value="">Unassigned</option>
            {membersQuery.data?.map((member) => (
              <option key={member.userId} value={member.userId}>
                {member.user.name}
              </option>
            ))}
          </select>
        </label>
        {message ? <p className="text-sm text-slate-600">{message}</p> : null}
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button className="rounded-md bg-slate-900 px-4 py-2 text-white" type="submit">
          Save task
        </button>
      </form>
      {!taskQuery.data.parentTaskId ? (
        <div className="mt-8">
          <h2 className="text-xl font-semibold">Subtasks</h2>
          <div className="mt-3 space-y-2">
            {taskQuery.data.subtasks?.length ? (
              taskQuery.data.subtasks.map((subtask) => (
                <Link
                  key={subtask.id}
                  to={`/orgs/${orgSlug}/projects/${projectId}/tasks/${subtask.id}`}
                  className="block rounded-md border border-slate-200 px-4 py-3 hover:bg-slate-50"
                >
                  <p className="font-medium">{subtask.title}</p>
                  <p className="text-sm text-slate-500">{subtask.status}</p>
                </Link>
              ))
            ) : (
              <p className="text-slate-600">No subtasks yet.</p>
            )}
          </div>
          <form
            className="mt-4 flex gap-2"
            onSubmit={async (event) => {
              event.preventDefault();
              setError(null);
              try {
                await createTask.mutateAsync({
                  organizationSlug: orgSlug,
                  projectId,
                  parentTaskId: taskId,
                  title: subtaskTitle,
                });
                setSubtaskTitle('');
                await taskQuery.refetch();
              } catch (err) {
                setError(getErrorMessage(err));
              }
            }}
          >
            <input
              className="flex-1 rounded-md border border-slate-300 px-3 py-2"
              value={subtaskTitle}
              onChange={(event) => setSubtaskTitle(event.target.value)}
              placeholder="Subtask title"
              required
            />
            <button className="rounded-md bg-slate-900 px-4 py-2 text-white" type="submit">
              Add subtask
            </button>
          </form>
        </div>
      ) : null}

      <div className="mt-8">
        <h2 className="text-xl font-semibold">Labels</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {taskLabelsQuery.data?.map((label) => (
            <button
              key={label.id}
              type="button"
              className="rounded-full border border-slate-300 px-3 py-1 text-sm"
              style={{ color: label.color }}
              onClick={async () => {
                setError(null);
                try {
                  await removeLabel.mutateAsync({
                    organizationSlug: orgSlug,
                    taskId,
                    labelId: label.id,
                  });
                  await taskLabelsQuery.refetch();
                } catch (err) {
                  setError(getErrorMessage(err));
                }
              }}
            >
              {label.name} ×
            </button>
          ))}
        </div>
        <form
          className="mt-4 flex gap-2"
          onSubmit={async (event) => {
            event.preventDefault();
            setError(null);
            try {
              await addLabel.mutateAsync({ organizationSlug: orgSlug, taskId, labelId });
              setLabelId('');
              await taskLabelsQuery.refetch();
            } catch (err) {
              setError(getErrorMessage(err));
            }
          }}
        >
          <select
            className="flex-1 rounded-md border border-slate-300 px-3 py-2"
            value={labelId}
            onChange={(event) => setLabelId(event.target.value)}
            required
          >
            <option value="">Add label</option>
            {labelsQuery.data
              ?.filter((label) => !taskLabelsQuery.data?.some((taskLabel) => taskLabel.id === label.id))
              .map((label) => (
                <option key={label.id} value={label.id}>
                  {label.name}
                </option>
              ))}
          </select>
          <button className="rounded-md bg-slate-900 px-4 py-2 text-white" type="submit">
            Apply
          </button>
        </form>
      </div>
      <button
        type="button"
        className="mt-6 text-sm text-red-600 underline"
        onClick={async () => {
          if (!window.confirm('Delete this task?')) return;
          setError(null);
          try {
            await deleteTask.mutateAsync({ organizationSlug: orgSlug, taskId });
            navigate(`/orgs/${orgSlug}/projects/${projectId}`);
          } catch (err) {
            setError(getErrorMessage(err));
          }
        }}
      >
        Delete task
      </button>
      <Link
        className="mt-6 inline-block text-sm underline"
        to={`/orgs/${orgSlug}/projects/${projectId}`}
      >
        Back to project
      </Link>
    </section>
  );
}
