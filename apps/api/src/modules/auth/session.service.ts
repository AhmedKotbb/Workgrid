import type { Response } from 'express';
import { loadEnv } from '../../config/env';
import { TokenService } from '../../lib/token.service';
import { SessionRepository } from './session.repository';

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export class SessionService {
  private readonly env = loadEnv();

  constructor(
    private readonly sessions: SessionRepository,
    private readonly tokens: TokenService,
  ) {}

  async createSession(userId: string, res: Response) {
    const token = this.tokens.createToken();
    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

    await this.sessions.create({
      userId,
      tokenHash: this.tokens.hashToken(token),
      expiresAt,
    });

    this.setCookie(res, token, expiresAt);
    return token;
  }

  async getSessionUser(rawToken: string | undefined) {
    if (!rawToken) {
      return null;
    }

    const session = await this.sessions.findByTokenHash(this.tokens.hashToken(rawToken));

    if (!session || session.expiresAt.getTime() <= Date.now() || !session.user.isActive) {
      return null;
    }

    await this.sessions.touch(session.id);
    return { session, user: session.user };
  }

  async deleteSession(rawToken: string | undefined, res: Response) {
    if (rawToken) {
      const session = await this.sessions.findByTokenHash(this.tokens.hashToken(rawToken));
      if (session) {
        await this.sessions.deleteById(session.id);
      }
    }

    this.clearCookie(res);
  }

  async deleteAllUserSessions(userId: string) {
    await this.sessions.deleteByUserId(userId);
  }

  private setCookie(res: Response, token: string, expiresAt: Date) {
    res.cookie(this.env.SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.env.NODE_ENV === 'production',
      expires: expiresAt,
      path: '/',
    });
  }

  private clearCookie(res: Response) {
    res.clearCookie(this.env.SESSION_COOKIE_NAME, {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.env.NODE_ENV === 'production',
      path: '/',
    });
  }
}
