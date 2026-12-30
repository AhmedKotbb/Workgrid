import { Link, useParams } from 'react-router';
import { Card } from '../../components/Card';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import { trpc } from '../../lib/trpc';

export function BillingPage() {
  const { orgSlug = '' } = useParams();
  const orgQuery = trpc.organization.get.useQuery({ organizationSlug: orgSlug });
  const subscriptionQuery = trpc.billing.getSubscription.useQuery({ organizationSlug: orgSlug });

  if (subscriptionQuery.isLoading || orgQuery.isLoading) {
    return <LoadingState label="Loading plan..." />;
  }

  if (subscriptionQuery.error || !subscriptionQuery.data) {
    return <ErrorState message="Could not load plan details." />;
  }

  const { plan, usage } = subscriptionQuery.data;
  const canSeeUsage = Boolean(usage);

  return (
    <div className="space-y-6">
      <PageHeader title="Plan and usage" />
      <Card>
        <p>
          Current plan: <span className="font-semibold">{plan.name}</span>
        </p>
        {canSeeUsage && usage ? (
          <div className="mt-4 space-y-2 text-muted">
            <p>
              Members: {usage.members}
              {'memberLimit' in plan && plan.memberLimit !== null
                ? ` / ${plan.memberLimit}`
                : ' / unlimited'}
            </p>
            <p>
              Projects: {usage.projects}
              {'projectLimit' in plan && plan.projectLimit !== null
                ? ` / ${plan.projectLimit}`
                : ' / unlimited'}
            </p>
            <p>
              Tasks per project:{' '}
              {'tasksPerProjectLimit' in plan && plan.tasksPerProjectLimit !== null
                ? `up to ${plan.tasksPerProjectLimit}`
                : 'unlimited'}
            </p>
          </div>
        ) : (
          <p className="mt-3 text-muted">Usage details are visible to Owners and Admins.</p>
        )}
        <Link className="mt-6 inline-block font-semibold text-link" to={`/orgs/${orgSlug}`}>
          Back to organization
        </Link>
      </Card>
    </div>
  );
}
