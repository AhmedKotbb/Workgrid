import { authenticatedProcedure, organizationProcedure, router } from '../../trpc/trpc';
import { organizationSlugSchema } from '../organizations/organization.schemas';
import { planService } from './billing.container';

export const billingRouter = router({
  getSubscription: organizationProcedure.input(organizationSlugSchema).query(({ ctx }) => {
    return planService.getSubscription(ctx.organization, ctx.membership.role);
  }),
  listPlans: authenticatedProcedure.query(() => {
    return planService.listPlans();
  }),
});
