import {
  createOrganizationSchema,
  memberActionSchema,
  organizationSlugSchema,
  updateMemberRoleSchema,
  updateOrganizationSchema,
} from './organization.schemas';
import { membershipService, organizationService } from './organization.container';
import {
  authenticatedProcedure,
  organizationProcedure,
  router,
  verifiedProcedure,
} from '../../trpc/trpc';

export const organizationRouter = router({
  create: verifiedProcedure.input(createOrganizationSchema).mutation(({ input, ctx }) => {
    return organizationService.create(ctx.user.id, input);
  }),
  listMine: authenticatedProcedure.query(({ ctx }) => {
    return organizationService.listMine(ctx.user.id);
  }),
  get: organizationProcedure.input(organizationSlugSchema).query(({ ctx }) => {
    return {
      ...ctx.organization,
      role: ctx.membership.role,
    };
  }),
  getMembership: organizationProcedure.input(organizationSlugSchema).query(({ ctx }) => {
    return {
      role: ctx.membership.role,
      organizationId: ctx.organization.id,
      organizationSlug: ctx.organization.slug,
    };
  }),
  update: organizationProcedure.input(updateOrganizationSchema).mutation(({ input, ctx }) => {
    return organizationService.update(ctx.organization.id, ctx.membership.role, input);
  }),
  listMembers: organizationProcedure.input(organizationSlugSchema).query(({ ctx }) => {
    return membershipService.listMembers(ctx.organization.id);
  }),
  updateMemberRole: organizationProcedure
    .input(updateMemberRoleSchema)
    .mutation(({ input, ctx }) => {
      return membershipService.updateRole(
        ctx.organization.id,
        ctx.membership.role,
        input.userId,
        input.role,
      );
    }),
  removeMember: organizationProcedure.input(memberActionSchema).mutation(({ input, ctx }) => {
    return membershipService.removeMember(ctx.organization.id, ctx.membership.role, input.userId);
  }),
  leave: organizationProcedure.input(organizationSlugSchema).mutation(({ ctx }) => {
    return membershipService.leave(ctx.organization.id, ctx.user.id, ctx.membership.role);
  }),
  transferOwnership: organizationProcedure.input(memberActionSchema).mutation(({ input, ctx }) => {
    return organizationService.transferOwnership(
      ctx.organization.id,
      ctx.user.id,
      ctx.membership.role,
      input.userId,
    );
  }),
  delete: organizationProcedure.input(organizationSlugSchema).mutation(({ ctx }) => {
    return organizationService.softDelete(ctx.organization.id, ctx.membership.role);
  }),
});
