import {
  authenticatedProcedure,
  organizationProcedure,
  publicProcedure,
  router,
  verifiedProcedure,
} from '../../trpc/trpc';
import { invitationService } from './invitation.container';
import {
  createInvitationSchema,
  invitationActionSchema,
  invitationIdSchema,
  invitationTokenSchema,
} from './invitation.schemas';
import { organizationSlugSchema } from '../organizations/organization.schemas';

export const invitationRouter = router({
  create: organizationProcedure.input(createInvitationSchema).mutation(({ input, ctx }) => {
    return invitationService.create(ctx.organization, ctx.membership.role, ctx.user.id, {
      email: input.email,
      role: input.role,
    });
  }),
  getByToken: publicProcedure.input(invitationTokenSchema).query(({ input }) => {
    return invitationService.getByToken(input.token);
  }),
  listMine: authenticatedProcedure.query(({ ctx }) => {
    return invitationService.listMine(ctx.user.email);
  }),
  accept: verifiedProcedure.input(invitationActionSchema).mutation(({ input, ctx }) => {
    return invitationService.accept(ctx.user, input);
  }),
  reject: verifiedProcedure.input(invitationActionSchema).mutation(({ input, ctx }) => {
    return invitationService.reject(ctx.user, input);
  }),
  list: organizationProcedure.input(organizationSlugSchema).query(({ ctx }) => {
    return invitationService.list(ctx.organization.id, ctx.membership.role);
  }),
  resend: organizationProcedure.input(invitationIdSchema).mutation(({ input, ctx }) => {
    return invitationService.resend(
      ctx.organization,
      ctx.membership.role,
      input.invitationId,
      ctx.user.id,
    );
  }),
  revoke: organizationProcedure.input(invitationIdSchema).mutation(({ input, ctx }) => {
    return invitationService.revoke(ctx.organization.id, ctx.membership.role, input.invitationId);
  }),
});
