import { superAdminProcedure, router } from '../../trpc/trpc';
import { adminOrganizationService, adminUserService } from './admin.container';
import { adminOrganizationIdSchema, adminUserIdSchema } from './admin.schemas';

export const adminRouter = router({
  ping: superAdminProcedure.query(() => ({
    status: 'ok' as const,
  })),
  listOrganizations: superAdminProcedure.query(() => {
    return adminOrganizationService.list();
  }),
  getOrganization: superAdminProcedure.input(adminOrganizationIdSchema).query(({ input }) => {
    return adminOrganizationService.get(input.organizationId);
  }),
  suspendOrganization: superAdminProcedure
    .input(adminOrganizationIdSchema)
    .mutation(({ input }) => {
      return adminOrganizationService.suspend(input.organizationId);
    }),
  restoreOrganization: superAdminProcedure
    .input(adminOrganizationIdSchema)
    .mutation(({ input }) => {
      return adminOrganizationService.restore(input.organizationId);
    }),
  listUsers: superAdminProcedure.query(() => {
    return adminUserService.list();
  }),
  getUser: superAdminProcedure.input(adminUserIdSchema).query(({ input }) => {
    return adminUserService.get(input.userId);
  }),
});
