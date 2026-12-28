import { Link, useNavigate, useParams } from 'react-router';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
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
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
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
      <Card>
        {error ? <ErrorState message={error} /> : null}
        <div className="mt-4 space-y-2">
          {listQuery.data?.items.length ? (
            listQuery.data.items.map((notification) => (
              <button
                key={notification.id}
                type="button"
                className={`block min-h-[var(--touch-min)] w-full rounded-[var(--radius-control)] border px-4 py-3 text-left ${
                  notification.isRead ? 'border-border bg-surface' : 'border-border bg-accent-soft'
                }`}
                onClick={() => {
                  void openNotification(notification);
                }}
              >
                <p className="font-semibold">{notification.title}</p>
                <p className="text-muted">{notification.body}</p>
              </button>
            ))
          ) : (
            <EmptyState title="You have no notifications." />
          )}
        </div>
        <Link className="mt-6 inline-block font-semibold text-link" to={`/orgs/${orgSlug}`}>
          Back to dashboard
        </Link>
      </Card>
    </div>
  );
}
