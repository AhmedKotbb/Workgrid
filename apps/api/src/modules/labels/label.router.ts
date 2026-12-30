import { organizationProcedure, router } from '../../trpc/trpc';
import { labelService } from './label.container';
import {
  createLabelSchema,
  labelIdSchema,
  listLabelsSchema,
  taskLabelSchema,
  updateLabelSchema,
} from './label.schemas';
import { taskIdSchema } from '../tasks/task.schemas';

export const labelRouter = router({
  create: organizationProcedure.input(createLabelSchema).mutation(({ input, ctx }) => {
    return labelService.create(ctx.organization.id, ctx.user.id, ctx.membership.role, {
      projectId: input.projectId,
      name: input.name,
      color: input.color,
    });
  }),
  list: organizationProcedure.input(listLabelsSchema).query(({ input, ctx }) => {
    return labelService.list(
      ctx.organization.id,
      input.projectId,
      ctx.user.id,
      ctx.membership.role,
    );
  }),
  update: organizationProcedure.input(updateLabelSchema).mutation(({ input, ctx }) => {
    return labelService.update(
      ctx.organization.id,
      input.labelId,
      ctx.user.id,
      ctx.membership.role,
      {
        name: input.name,
        color: input.color,
      },
    );
  }),
  delete: organizationProcedure.input(labelIdSchema).mutation(({ input, ctx }) => {
    return labelService.delete(
      ctx.organization.id,
      input.labelId,
      ctx.user.id,
      ctx.membership.role,
    );
  }),
  listForTask: organizationProcedure.input(taskIdSchema).query(({ input, ctx }) => {
    return labelService.listForTask(
      ctx.organization.id,
      input.taskId,
      ctx.user.id,
      ctx.membership.role,
    );
  }),
});

export const taskLabelRouter = router({
  addLabel: organizationProcedure.input(taskLabelSchema).mutation(({ input, ctx }) => {
    return labelService.addToTask(
      ctx.organization.id,
      input.taskId,
      input.labelId,
      ctx.user.id,
      ctx.membership.role,
    );
  }),
  removeLabel: organizationProcedure.input(taskLabelSchema).mutation(({ input, ctx }) => {
    return labelService.removeFromTask(
      ctx.organization.id,
      input.taskId,
      input.labelId,
      ctx.user.id,
      ctx.membership.role,
    );
  }),
});
