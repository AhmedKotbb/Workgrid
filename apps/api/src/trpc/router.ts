import { authRouter } from '../modules/auth/auth.router';
import { healthRouter } from '../modules/health/health.router';
import { userRouter } from '../modules/users/user.router';
import { router } from './trpc';

export const appRouter = router({
  health: healthRouter,
  auth: authRouter,
  user: userRouter,
});

export type AppRouter = typeof appRouter;
