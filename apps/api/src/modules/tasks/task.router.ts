import { organizationProcedure, router } from '../../trpc/trpc';
import { labelService } from '../labels/label.container';
import { taskLabelSchema } from '../labels/label.schemas';
import { taskService } from './task.container';
import {
  assignTaskSchema,
  createTaskSchema,
  listTasksSchema,
  taskIdSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
} from './task.schemas';

export const taskRouter = router({
  create: organizationProcedure.input(createTaskSchema).mutation(({ input, ctx }) => {
    return taskService.create(ctx.organization.id, ctx.user.id, ctx.membership.role, {
      projectId: input.projectId,
      title: input.title,
      description: input.description,
      parentTaskId: input.parentTaskId,
    });
  }),
  listByProject: organizationProcedure.input(listTasksSchema).query(({ input, ctx }) => {
    return taskService.listByProject(
      ctx.organization.id,
      input.projectId,
      ctx.user.id,
      ctx.membership.role,
      {
        status: input.status,
        priority: input.priority,
        assigneeUserId: input.assigneeUserId,
        unassigned: input.unassigned,
        labelId: input.labelId,
        dueDateFrom: input.dueDateFrom,
        dueDateTo: input.dueDateTo,
        sortBy: input.sortBy,
        sortDir: input.sortDir,
      },
    );
  }),
  get: organizationProcedure.input(taskIdSchema).query(({ input, ctx }) => {
    return taskService.get(ctx.organization.id, input.taskId, ctx.user.id, ctx.membership.role);
  }),
  update: organizationProcedure.input(updateTaskSchema).mutation(({ input, ctx }) => {
    return taskService.update(ctx.organization.id, input.taskId, ctx.user.id, ctx.membership.role, {
      title: input.title,
      description: input.description,
      status: input.status,
      priority: input.priority,
      dueDate: input.dueDate,
    });
  }),
  updateStatus: organizationProcedure.input(updateTaskStatusSchema).mutation(({ input, ctx }) => {
    return taskService.updateStatus(
      ctx.organization.id,
      input.taskId,
      ctx.user.id,
      ctx.membership.role,
      input.status,
    );
  }),
  assign: organizationProcedure.input(assignTaskSchema).mutation(({ input, ctx }) => {
    return taskService.assign(
      ctx.organization.id,
      input.taskId,
      ctx.user.id,
      ctx.membership.role,
      input.assigneeUserId,
    );
  }),
  delete: organizationProcedure.input(taskIdSchema).mutation(({ input, ctx }) => {
    return taskService.delete(ctx.organization.id, input.taskId, ctx.user.id, ctx.membership.role);
  }),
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
