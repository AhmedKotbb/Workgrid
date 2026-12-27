import { authenticatedProcedure, router } from '../../trpc/trpc';
import { updateProfileSchema } from '../auth/auth.schemas';
import { userService } from '../auth/auth.container';

export const userRouter = router({
  updateProfile: authenticatedProcedure.input(updateProfileSchema).mutation(({ input, ctx }) => {
    return userService.updateProfile(ctx.user.id, input.name);
  }),
});
