import { adminRouter } from '../modules/admin/admin.router';
import { authRouter } from '../modules/auth/auth.router';
import { billingRouter } from '../modules/billing/billing.router';
import { healthRouter } from '../modules/health/health.router';
import { invitationRouter } from '../modules/invitations/invitation.router';
import { labelRouter } from '../modules/labels/label.router';
import { organizationRouter } from '../modules/organizations/organization.router';
import { projectRouter } from '../modules/projects/project.router';
import { taskRouter } from '../modules/tasks/task.router';
import { userRouter } from '../modules/users/user.router';
import { router } from './trpc';

export const appRouter = router({
  health: healthRouter,
  auth: authRouter,
  user: userRouter,
  organization: organizationRouter,
  project: projectRouter,
  task: taskRouter,
  label: labelRouter,
  invitation: invitationRouter,
  billing: billingRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
