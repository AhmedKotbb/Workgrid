import { organizationProcedure, router } from '../../trpc/trpc';
import { commentService } from './comment.container';
import {
  commentIdSchema,
  createCommentSchema,
  listCommentsSchema,
  updateCommentSchema,
} from './comment.schemas';

export const commentRouter = router({
  listByTask: organizationProcedure.input(listCommentsSchema).query(({ input, ctx }) => {
    return commentService.listByTask(
      ctx.organization.id,
      input.taskId,
      ctx.user.id,
      ctx.membership.role,
    );
  }),
  create: organizationProcedure.input(createCommentSchema).mutation(({ input, ctx }) => {
    return commentService.create(
      ctx.organization.id,
      input.taskId,
      ctx.user.id,
      ctx.membership.role,
      input.body,
    );
  }),
  update: organizationProcedure.input(updateCommentSchema).mutation(({ input, ctx }) => {
    return commentService.update(
      ctx.organization.id,
      input.commentId,
      ctx.user.id,
      ctx.membership.role,
      input.body,
    );
  }),
  delete: organizationProcedure.input(commentIdSchema).mutation(({ input, ctx }) => {
    return commentService.delete(
      ctx.organization.id,
      input.commentId,
      ctx.user.id,
      ctx.membership.role,
    );
  }),
});
