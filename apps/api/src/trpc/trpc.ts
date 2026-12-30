import { initTRPC, TRPCError } from '@trpc/server';
import { AppError, toTrpcError } from '../lib/errors';
import {
  authorizationService,
  tenantService,
} from '../modules/organizations/organization.container';
import { organizationSlugSchema } from '../modules/organizations/organization.schemas';
import type { Context } from './context';

const t = initTRPC.context<Context>().create();

const errorMapper = t.middleware(async ({ next }) => {
  const result = await next();
  if (!result.ok) {
    if (result.error.cause instanceof AppError) {
      throw toTrpcError(result.error.cause);
    }
    throw result.error;
  }
  return result;
});

export const router = t.router;
export const publicProcedure = t.procedure.use(errorMapper);

export const authenticatedProcedure = publicProcedure.use(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'You must be logged in',
    });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

export const verifiedProcedure = authenticatedProcedure.use(({ ctx, next }) => {
  if (!ctx.user.emailVerifiedAt) {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'Verify your email before continuing',
    });
  }

  return next({ ctx });
});

export const organizationProcedure = verifiedProcedure
  .input(organizationSlugSchema)
  .use(async ({ ctx, input, next }) => {
    const tenant = await tenantService.resolve(input.organizationSlug, ctx.user.id);
    return next({
      ctx: {
        ...ctx,
        organization: tenant.organization,
        membership: tenant.membership,
      },
    });
  });

export const superAdminProcedure = authenticatedProcedure.use(({ ctx, next }) => {
  authorizationService.assertSuperAdmin(ctx.user);
  return next({ ctx });
});
