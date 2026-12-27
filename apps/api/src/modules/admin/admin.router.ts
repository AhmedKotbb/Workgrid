import { superAdminProcedure, router } from '../../trpc/trpc';

export const adminRouter = router({
  ping: superAdminProcedure.query(() => ({
    status: 'ok' as const,
  })),
});
