import { organizationProcedure, router } from '../../trpc/trpc';
import { dashboardService } from './dashboard.container';
import { dashboardSchema } from './dashboard.schemas';

export const dashboardRouter = router({
  personal: organizationProcedure.input(dashboardSchema).query(({ ctx }) => {
    return dashboardService.personal(ctx.organization.id, ctx.user.id, ctx.membership.role);
  }),
  organization: organizationProcedure.input(dashboardSchema).query(({ ctx }) => {
    return dashboardService.organization(ctx.organization.id, ctx.membership.role);
  }),
});
