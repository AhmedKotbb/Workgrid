import { initTRPC, TRPCError } from '@trpc/server';
import { toTrpcError } from '../lib/errors';
import type { Context } from './context';

const t = initTRPC.context<Context>().create();

const errorMapper = t.middleware(async ({ next }) => {
  const result = await next();
  if (!result.ok) {
    throw toTrpcError(result.error.cause ?? result.error);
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
