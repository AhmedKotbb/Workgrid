import { organizationProcedure, router } from '../../trpc/trpc';
import { projectService } from './project.container';
import {
  createProjectSchema,
  projectIdSchema,
  projectMemberSchema,
  updateProjectSchema,
} from './project.schemas';
import { organizationSlugSchema } from '../organizations/organization.schemas';

export const projectRouter = router({
  create: organizationProcedure.input(createProjectSchema).mutation(({ input, ctx }) => {
    return projectService.create(ctx.organization.id, ctx.user.id, {
      name: input.name,
      description: input.description,
    });
  }),
  list: organizationProcedure.input(organizationSlugSchema).query(({ ctx }) => {
    return projectService.list(ctx.organization.id, ctx.user.id, ctx.membership.role);
  }),
  listArchived: organizationProcedure.input(organizationSlugSchema).query(({ ctx }) => {
    return projectService.listArchived(ctx.organization.id, ctx.user.id, ctx.membership.role);
  }),
  archive: organizationProcedure.input(projectIdSchema).mutation(({ input, ctx }) => {
    return projectService.archive(
      ctx.organization.id,
      input.projectId,
      ctx.user.id,
      ctx.membership.role,
    );
  }),
  restore: organizationProcedure.input(projectIdSchema).mutation(({ input, ctx }) => {
    return projectService.restore(
      ctx.organization.id,
      input.projectId,
      ctx.user.id,
      ctx.membership.role,
    );
  }),
  delete: organizationProcedure.input(projectIdSchema).mutation(({ input, ctx }) => {
    return projectService.delete(
      ctx.organization.id,
      input.projectId,
      ctx.user.id,
      ctx.membership.role,
    );
  }),
  get: organizationProcedure.input(projectIdSchema).query(({ input, ctx }) => {
    return projectService.get(
      ctx.organization.id,
      input.projectId,
      ctx.user.id,
      ctx.membership.role,
    );
  }),
  update: organizationProcedure.input(updateProjectSchema).mutation(({ input, ctx }) => {
    return projectService.update(
      ctx.organization.id,
      input.projectId,
      ctx.user.id,
      ctx.membership.role,
      {
        name: input.name,
        description: input.description,
        status: input.status,
        priority: input.priority,
        deadline: input.deadline,
      },
    );
  }),
  listMembers: organizationProcedure.input(projectIdSchema).query(({ input, ctx }) => {
    return projectService.listMembers(
      ctx.organization.id,
      input.projectId,
      ctx.user.id,
      ctx.membership.role,
    );
  }),
  addMember: organizationProcedure.input(projectMemberSchema).mutation(({ input, ctx }) => {
    return projectService.addMember(
      ctx.organization.id,
      input.projectId,
      ctx.user.id,
      ctx.membership.role,
      input.userId,
    );
  }),
  removeMember: organizationProcedure.input(projectMemberSchema).mutation(({ input, ctx }) => {
    return projectService.removeMember(
      ctx.organization.id,
      input.projectId,
      ctx.user.id,
      ctx.membership.role,
      input.userId,
    );
  }),
});
