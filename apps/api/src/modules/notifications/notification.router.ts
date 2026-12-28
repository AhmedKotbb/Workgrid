import { authenticatedProcedure, router } from '../../trpc/trpc';
import { notificationService } from './notification.container';
import { listNotificationsSchema, notificationIdSchema } from './notification.schemas';

export const notificationRouter = router({
  list: authenticatedProcedure.input(listNotificationsSchema).query(({ input, ctx }) => {
    return notificationService.list(ctx.user.id, input);
  }),
  unreadCount: authenticatedProcedure.query(({ ctx }) => {
    return notificationService.unreadCount(ctx.user.id);
  }),
  markRead: authenticatedProcedure.input(notificationIdSchema).mutation(({ input, ctx }) => {
    return notificationService.markRead(ctx.user.id, input.notificationId);
  }),
  markAllRead: authenticatedProcedure.mutation(({ ctx }) => {
    return notificationService.markAllRead(ctx.user.id);
  }),
});
