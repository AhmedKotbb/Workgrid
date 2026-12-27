import { adminRouter } from '../modules/admin/admin.router';
import { authRouter } from '../modules/auth/auth.router';
import { healthRouter } from '../modules/health/health.router';
import { organizationRouter } from '../modules/organizations/organization.router';
import { userRouter } from '../modules/users/user.router';
import { router } from './trpc';

export const appRouter = router({
  health: healthRouter,
  auth: authRouter,
  user: userRouter,
  organization: organizationRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
