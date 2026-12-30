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

export function TaskDetailPage() {
  const { orgSlug = '', projectId = '', taskId = '' } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const orgQuery = trpc.organization.get.useQuery({ organizationSlug: orgSlug });
  const projectQuery = trpc.project.get.useQuery({ organizationSlug: orgSlug, projectId });
  const taskQuery = trpc.task.get.useQuery({ organizationSlug: orgSlug, taskId });
  const commentsQuery = trpc.comment.listByTask.useQuery({ organizationSlug: orgSlug, taskId });
  const createComment = trpc.comment.create.useMutation();
  const updateComment = trpc.comment.update.useMutation();
  const deleteComment = trpc.comment.delete.useMutation();
  const [commentBody, setCommentBody] = useState('');
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingBody, setEditingBody] = useState('');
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
      setDueDate(
        taskQuery.data.dueDate ? new Date(taskQuery.data.dueDate).toISOString().slice(0, 10) : '',
      );
      setAssigneeUserId(taskQuery.data.assigneeUserId ?? '');
    }
  }, [taskQuery.data]);

  if (taskQuery.isLoading || projectQuery.isLoading || orgQuery.isLoading) {
    return <LoadingState label="Loading task..." />;
  }

  if (taskQuery.error || !taskQuery.data) {
    return <ErrorState message="Task not found." />;
  }

  const isArchived = Boolean(projectQuery.data?.isArchived);
  const role = orgQuery.data?.role;
  const canDeleteAnyComment = role === 'owner' || role === 'admin';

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
    <div className="space-y-6">
      <PageHeader title="Task details" />
      <form className="grid gap-6 min-[700px]:grid-cols-[minmax(0,1fr)_18rem]" onSubmit={onSave}>
        <Card>
          <Input
            id="task-title"
            label="Title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
          <div className="mt-4">
            <Textarea
              id="task-description"
              label="Description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
          {message ? <p className="mt-3 text-muted">{message}</p> : null}
          {error ? (
            <div className="mt-3">
              <ErrorState message={error} />
            </div>
          ) : null}
          <div className="mt-4">
            <Button type="submit">Save task</Button>
          </div>
        </Card>
        <Card>
          <div className="space-y-4">
            <Select
              id="task-status"
              label="Status"
              value={status}
              onChange={(event) => setStatus(event.target.value as typeof status)}
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="in_review">In Review</option>
              <option value="done">Done</option>
            </Select>
            <Select
              id="task-priority"
              label="Priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value as typeof priority)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </Select>
            <Input
              id="task-due-date"
              label="Due date"
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
            />
            <Select
              id="task-assignee"
              label="Assignee"
              value={assigneeUserId}
              onChange={(event) => setAssigneeUserId(event.target.value)}
            >
              <option value="">Unassigned</option>
              {membersQuery.data?.map((member) => (
                <option key={member.userId} value={member.userId}>
                  {member.user.name}
                </option>
              ))}
            </Select>
          </div>
        </Card>
      </form>

      {!taskQuery.data.parentTaskId ? (
        <Card>
          <h2 className="text-[length:var(--text-section)] font-semibold">Subtasks</h2>
          <div className="mt-3 space-y-2">
            {taskQuery.data.subtasks?.length ? (
              taskQuery.data.subtasks.map((subtask) => (
                <Link
                  key={subtask.id}
                  to={`/orgs/${orgSlug}/projects/${projectId}/tasks/${subtask.id}`}
                  className="block rounded-[var(--radius-control)] border border-border px-4 py-3 hover:bg-accent-soft"
                >
                  <p className="font-semibold">{subtask.title}</p>
                  <p className="text-[length:var(--text-chip)] text-muted">{subtask.status}</p>
                </Link>
              ))
            ) : (
              <EmptyState title="No subtasks yet." />
            )}
          </div>
          <form
            className="mt-4 flex flex-wrap gap-2"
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
            <div className="min-w-56 flex-1">
              <Input
                value={subtaskTitle}
                onChange={(event) => setSubtaskTitle(event.target.value)}
                placeholder="Subtask title"
                required
              />
            </div>
            <Button type="submit">Add subtask</Button>
          </form>
        </Card>
      ) : null}

      <Card>
        <h2 className="text-[length:var(--text-section)] font-semibold">Labels</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {taskLabelsQuery.data?.map((label) => (
            <button
              key={label.id}
              type="button"
              className="min-h-[var(--touch-min)] rounded-full border border-border px-3 text-[length:var(--text-chip)]"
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
          className="mt-4 flex flex-wrap gap-2"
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
          <div className="min-w-56 flex-1">
            <Select value={labelId} onChange={(event) => setLabelId(event.target.value)} required>
              <option value="">Add label</option>
              {labelsQuery.data
                ?.filter(
                  (label) => !taskLabelsQuery.data?.some((taskLabel) => taskLabel.id === label.id),
                )
                .map((label) => (
                  <option key={label.id} value={label.id}>
                    {label.name}
                  </option>
                ))}
            </Select>
          </div>
          <Button type="submit">Apply</Button>
        </form>
      </Card>

      <Card>
        <h2 className="text-[length:var(--text-section)] font-semibold">Comments</h2>
        <div className="mt-3 space-y-3">
          {commentsQuery.data?.length ? (
            commentsQuery.data.map((comment) => (
              <div
                key={comment.id}
                className="rounded-[var(--radius-control)] border border-border px-4 py-3"
              >
                <p className="text-[length:var(--text-chip)] text-muted">
                  {comment.author.name} · {new Date(comment.createdAt).toLocaleString()}
                  {comment.isEdited ? ' · edited' : ''}
                </p>
                {editingCommentId === comment.id ? (
                  <form
                    className="mt-2 space-y-2"
                    onSubmit={async (event) => {
                      event.preventDefault();
                      setError(null);
                      try {
                        await updateComment.mutateAsync({
                          organizationSlug: orgSlug,
                          commentId: comment.id,
                          body: editingBody,
                        });
                        setEditingCommentId(null);
                        await commentsQuery.refetch();
                      } catch (err) {
                        setError(getErrorMessage(err));
                      }
                    }}
                  >
                    <Textarea
                      value={editingBody}
                      onChange={(event) => setEditingBody(event.target.value)}
                      required
                    />
                    <div className="flex gap-3">
                      <Button type="submit">Save</Button>
                      <Button
                        variant="secondary"
                        type="button"
                        onClick={() => setEditingCommentId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <p className="mt-2 whitespace-pre-wrap">{comment.body}</p>
                )}
                {!isArchived ? (
                  <div className="mt-2 flex gap-3">
                    {comment.authorUserId === user?.id ? (
                      <Button
                        variant="ghost"
                        type="button"
                        onClick={() => {
                          setEditingCommentId(comment.id);
                          setEditingBody(comment.body);
                        }}
                      >
                        Edit
                      </Button>
                    ) : null}
                    {comment.authorUserId === user?.id || canDeleteAnyComment ? (
                      <Button
                        variant="danger"
                        type="button"
                        onClick={async () => {
                          setError(null);
                          try {
                            await deleteComment.mutateAsync({
                              organizationSlug: orgSlug,
                              commentId: comment.id,
                            });
                            await commentsQuery.refetch();
                          } catch (err) {
                            setError(getErrorMessage(err));
                          }
                        }}
                      >
                        Delete
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ))
          ) : (
            <EmptyState title="No comments yet." />
          )}
        </div>
        {!isArchived ? (
          <form
            className="mt-4 space-y-2"
            onSubmit={async (event) => {
              event.preventDefault();
              setError(null);
              try {
                await createComment.mutateAsync({
                  organizationSlug: orgSlug,
                  taskId,
                  body: commentBody,
                });
                setCommentBody('');
                await commentsQuery.refetch();
              } catch (err) {
                setError(getErrorMessage(err));
              }
            }}
          >
            <Textarea
              value={commentBody}
              onChange={(event) => setCommentBody(event.target.value)}
              placeholder="Write a comment"
              required
            />
            <Button type="submit">Add comment</Button>
          </form>
        ) : (
          <p className="mt-3 text-warning">
            Comments are read-only while this project is archived.
          </p>
        )}
      </Card>

      {!isArchived ? (
        <Button
          variant="danger"
          type="button"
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
        </Button>
      ) : null}
      <Link
        className="inline-block font-semibold text-link"
        to={`/orgs/${orgSlug}/projects/${projectId}`}
      >
        Back to project
      </Link>
    </div>
  );
}
