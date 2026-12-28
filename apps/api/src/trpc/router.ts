import { adminRouter } from '../modules/admin/admin.router';
import { authRouter } from '../modules/auth/auth.router';
import { billingRouter } from '../modules/billing/billing.router';
import { commentRouter } from '../modules/comments/comment.router';
import { dashboardRouter } from '../modules/dashboard/dashboard.router';
import { healthRouter } from '../modules/health/health.router';
import { invitationRouter } from '../modules/invitations/invitation.router';
import { labelRouter } from '../modules/labels/label.router';
import { notificationRouter } from '../modules/notifications/notification.router';
import { organizationRouter } from '../modules/organizations/organization.router';
import { projectRouter } from '../modules/projects/project.router';
import { taskRouter } from '../modules/tasks/task.router';
import { teamRouter } from '../modules/teams/team.router';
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
  team: teamRouter,
  comment: commentRouter,
  dashboard: dashboardRouter,
  invitation: invitationRouter,
  notification: notificationRouter,
  billing: billingRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
