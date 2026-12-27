import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  requestPasswordResetSchema,
  resetPasswordSchema,
  tokenSchema,
} from './auth.schemas';
import { authService } from './auth.container';
import { authenticatedProcedure, publicProcedure, router } from '../../trpc/trpc';

export const authRouter = router({
  register: publicProcedure.input(registerSchema).mutation(({ input, ctx }) => {
    return authService.register(input, ctx.res);
  }),
  login: publicProcedure.input(loginSchema).mutation(({ input, ctx }) => {
    return authService.login(input, ctx.res);
  }),
  logout: authenticatedProcedure.mutation(({ ctx }) => {
    return authService.logout(ctx.rawToken, ctx.res);
  }),
  me: authenticatedProcedure.query(({ ctx }) => {
    return authService.getCurrentUser(ctx.user);
  }),
  requestEmailVerification: authenticatedProcedure.mutation(({ ctx }) => {
    return authService.requestEmailVerification(ctx.user.id);
  }),
  verifyEmail: publicProcedure.input(tokenSchema).mutation(({ input }) => {
    return authService.verifyEmail(input.token);
  }),
  requestPasswordReset: publicProcedure.input(requestPasswordResetSchema).mutation(({ input }) => {
    return authService.requestPasswordReset(input.email);
  }),
  resetPassword: publicProcedure.input(resetPasswordSchema).mutation(({ input, ctx }) => {
    return authService.resetPassword(input, ctx.res);
  }),
  changePassword: authenticatedProcedure.input(changePasswordSchema).mutation(({ input, ctx }) => {
    return authService.changePassword(ctx.user.id, input);
  }),
});
