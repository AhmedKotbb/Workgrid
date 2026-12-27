import { Link, useParams } from 'react-router';
import { trpc } from '../../lib/trpc';

export function BillingPage() {
  const { orgSlug = '' } = useParams();
  const orgQuery = trpc.organization.get.useQuery({ organizationSlug: orgSlug });
  const subscriptionQuery = trpc.billing.getSubscription.useQuery({ organizationSlug: orgSlug });

  if (subscriptionQuery.isLoading || orgQuery.isLoading) {
    return <p>Loading plan...</p>;
  }

  if (subscriptionQuery.error || !subscriptionQuery.data) {
    return <p className="text-red-600">Could not load plan details.</p>;
  }

  const { plan, usage } = subscriptionQuery.data;
  const canSeeUsage = Boolean(usage);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold">Plan and usage</h1>
      <p className="mt-3 text-slate-700">
        Current plan: <span className="font-medium">{plan.name}</span>
      </p>
      {canSeeUsage && usage ? (
        <div className="mt-4 space-y-2 text-sm text-slate-700">
          <p>
            Members: {usage.members}
            {'memberLimit' in plan && plan.memberLimit !== null ? ` / ${plan.memberLimit}` : ' / unlimited'}
          </p>
          <p>
            Projects: {usage.projects}
            {'projectLimit' in plan && plan.projectLimit !== null ? ` / ${plan.projectLimit}` : ' / unlimited'}
          </p>
          <p>
            Tasks per project:{' '}
            {'tasksPerProjectLimit' in plan && plan.tasksPerProjectLimit !== null
              ? `up to ${plan.tasksPerProjectLimit}`
              : 'unlimited'}
          </p>
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-500">Usage details are visible to Owners and Admins.</p>
      )}
      <Link className="mt-6 inline-block text-sm underline" to={`/orgs/${orgSlug}`}>
        Back to organization
      </Link>
    </section>
  );
}
