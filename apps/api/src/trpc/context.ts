import type { CreateExpressContextOptions } from '@trpc/server/adapters/express';
import { loadEnv } from '../config/env';
import { sessionService } from '../modules/auth/auth.container';

export async function createContext({ req, res }: CreateExpressContextOptions) {
  const env = loadEnv();
  const rawToken = req.cookies?.[env.SESSION_COOKIE_NAME] as string | undefined;
  const sessionUser = await sessionService.getSessionUser(rawToken);

  return {
    req,
    res,
    rawToken,
    user: sessionUser?.user ?? null,
    session: sessionUser?.session ?? null,
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
