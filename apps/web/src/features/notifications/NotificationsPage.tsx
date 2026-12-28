import { Link, useNavigate, useParams } from 'react-router';
import { trpc } from '../../lib/trpc';
import { getErrorMessage } from '../auth/api-error';
import { useState } from 'react';

export function NotificationsPage() {
  const { orgSlug = '' } = useParams();
  const navigate = useNavigate();
  const listQuery = trpc.notification.list.useQuery({ organizationSlug: orgSlug });
  const unreadQuery = trpc.notification.unreadCount.useQuery();
  const markRead = trpc.notification.markRead.useMutation();
  const markAllRead = trpc.notification.markAllRead.useMutation();
  const [error, setError] = useState<string | null>(null);

  async function openNotification(notification: {
    id: string;
    type: string;
    organizationSlug: string | null;
    projectId: string | null;
    taskId: string | null;
  }) {
    setError(null);
    try {
      await markRead.mutateAsync({ notificationId: notification.id });
      await Promise.all([listQuery.refetch(), unreadQuery.refetch()]);
      if (notification.type === 'invitation_received') {
        navigate('/orgs');
        return;
      }
      if (notification.taskId && notification.projectId && notification.organizationSlug) {
        navigate(
          `/orgs/${notification.organizationSlug}/projects/${notification.projectId}/tasks/${notification.taskId}`,
        );
        return;
      }
      if (notification.projectId && notification.organizationSlug) {
        navigate(`/orgs/${notification.organizationSlug}/projects/${notification.projectId}`);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Notifications</h1>
        <button
          type="button"
          className="text-sm underline"
          onClick={async () => {
            setError(null);
            try {
              await markAllRead.mutateAsync();
              await Promise.all([listQuery.refetch(), unreadQuery.refetch()]);
            } catch (err) {
              setError(getErrorMessage(err));
            }
          }}
        >
          Mark all read
        </button>
      </div>
      {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
      <div className="mt-4 space-y-2">
        {listQuery.data?.items.length ? (
          listQuery.data.items.map((notification) => (
            <button
              key={notification.id}
              type="button"
              className={`block w-full rounded-md border px-4 py-3 text-left ${
                notification.isRead ? 'border-slate-200 bg-white' : 'border-slate-300 bg-slate-50'
              }`}
              onClick={() => {
                void openNotification(notification);
              }}
            >
              <p className="font-medium">{notification.title}</p>
              <p className="text-sm text-slate-600">{notification.body}</p>
            </button>
          ))
        ) : (
          <p className="text-slate-600">You have no notifications.</p>
        )}
      </div>
      <Link className="mt-6 inline-block text-sm underline" to={`/orgs/${orgSlug}`}>
        Back to dashboard
      </Link>
    </section>
  );
}
