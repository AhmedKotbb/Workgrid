import { useNavigate, useParams } from 'react-router';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { PageHeader } from '../../components/PageHeader';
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
    <div className="space-y-4">
      <PageHeader
        title="Inbox"
        actions={
          <Button
            variant="secondary"
            type="button"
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
          </Button>
        }
      />
      {error ? <ErrorState message={error} /> : null}
      <div className="overflow-hidden rounded-[8px] border border-border">
        {listQuery.data?.items.length ? (
          listQuery.data.items.map((notification) => (
            <button
              key={notification.id}
              type="button"
              className={`block w-full border-b border-border px-3 py-2.5 text-left last:border-b-0 hover:bg-hover ${
                notification.isRead ? 'bg-transparent' : 'bg-hover/60'
              }`}
              onClick={() => {
                void openNotification(notification);
              }}
            >
              <p className="text-[13px] font-medium">{notification.title}</p>
              <p className="text-[12px] text-muted">{notification.body}</p>
            </button>
          ))
        ) : (
          <EmptyState title="You have no notifications." />
        )}
      </div>
    </div>
  );
}
