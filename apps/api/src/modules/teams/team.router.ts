import { organizationProcedure, router } from '../../trpc/trpc';
import { organizationSlugSchema } from '../organizations/organization.schemas';
import { teamService } from './team.container';
import {
  createTeamSchema,
  listProjectTeamsSchema,
  projectTeamSchema,
  teamIdSchema,
  teamMemberSchema,
  updateTeamSchema,
} from './team.schemas';

export const teamRouter = router({
  create: organizationProcedure.input(createTeamSchema).mutation(({ input, ctx }) => {
    return teamService.create(ctx.organization.id, ctx.membership.role, {
      name: input.name,
      description: input.description,
    });
  }),
  list: organizationProcedure.input(organizationSlugSchema).query(({ ctx }) => {
    return teamService.list(ctx.organization.id, ctx.user.id, ctx.membership.role);
  }),
  get: organizationProcedure.input(teamIdSchema).query(({ input, ctx }) => {
    return teamService.get(
      ctx.organization.id,
      input.teamId,
      ctx.user.id,
      ctx.membership.role,
    );
  }),
  update: organizationProcedure.input(updateTeamSchema).mutation(({ input, ctx }) => {
    return teamService.update(ctx.organization.id, input.teamId, ctx.membership.role, {
      name: input.name,
      description: input.description,
    });
  }),
  delete: organizationProcedure.input(teamIdSchema).mutation(({ input, ctx }) => {
    return teamService.delete(ctx.organization.id, input.teamId, ctx.membership.role);
  }),
  addMember: organizationProcedure.input(teamMemberSchema).mutation(({ input, ctx }) => {
    return teamService.addMember(
      ctx.organization.id,
      input.teamId,
      ctx.membership.role,
      input.userId,
    );
  }),
  removeMember: organizationProcedure.input(teamMemberSchema).mutation(({ input, ctx }) => {
    return teamService.removeMember(
      ctx.organization.id,
      input.teamId,
      ctx.membership.role,
      input.userId,
    );
  }),
  assignToProject: organizationProcedure.input(projectTeamSchema).mutation(({ input, ctx }) => {
    return teamService.assignToProject(
      ctx.organization.id,
      input.projectId,
      input.teamId,
      ctx.user.id,
      ctx.membership.role,
    );
  }),
  unassignFromProject: organizationProcedure.input(projectTeamSchema).mutation(({ input, ctx }) => {
    return teamService.unassignFromProject(
      ctx.organization.id,
      input.projectId,
      input.teamId,
      ctx.user.id,
      ctx.membership.role,
    );
  }),
  listForProject: organizationProcedure.input(listProjectTeamsSchema).query(({ input, ctx }) => {
    return teamService.listForProject(
      ctx.organization.id,
      input.projectId,
      ctx.user.id,
      ctx.membership.role,
    );
  }),
});
