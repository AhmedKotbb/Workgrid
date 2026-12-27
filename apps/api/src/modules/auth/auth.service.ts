import type { Response } from 'express';
import { AppError } from '../../lib/errors';
import { PasswordService } from '../../lib/password.service';
import { TokenService } from '../../lib/token.service';
import { MailService } from '../mail/mail.service';
import { toPublicUser, UserRepository } from '../users/user.repository';
import { AuthTokenRepository } from './auth-token.repository';
import { SessionService } from './session.service';

const VERIFICATION_DURATION_MS = 24 * 60 * 60 * 1000;
const RESET_DURATION_MS = 60 * 60 * 1000;

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly tokensRepo: AuthTokenRepository,
    private readonly passwords: PasswordService,
    private readonly tokens: TokenService,
    private readonly sessions: SessionService,
    private readonly mail: MailService,
  ) {}

  async register(
    input: { name: string; email: string; password: string },
    res: Response,
  ) {
    const existing = await this.users.findByEmail(input.email);
    if (existing) {
      throw new AppError('An account with this email already exists', 'CONFLICT');
    }

    const user = await this.users.create({
      name: input.name,
      email: input.email,
      passwordHash: await this.passwords.hash(input.password),
    });

    await this.sendVerification(user.id, user.email);
    await this.sessions.createSession(user.id, res);

    return toPublicUser(user);
  }

  async login(input: { email: string; password: string }, res: Response) {
    const user = await this.users.findByEmail(input.email);
    const passwordMatches = user
      ? await this.passwords.verify(user.passwordHash, input.password)
      : false;

    if (!user || !passwordMatches || !user.isActive) {
      throw new AppError('Invalid email or password', 'UNAUTHORIZED');
    }

    await this.sessions.createSession(user.id, res);
    return toPublicUser(user);
  }

  async logout(rawToken: string | undefined, res: Response) {
    await this.sessions.deleteSession(rawToken, res);
    return { success: true as const };
  }

  getCurrentUser(user: Parameters<typeof toPublicUser>[0]) {
    return toPublicUser(user);
  }

  async requestEmailVerification(userId: string) {
    const user = await this.users.findById(userId);
    if (!user) {
      throw new AppError('User not found', 'NOT_FOUND');
    }

    if (user.emailVerifiedAt) {
      return { success: true as const };
    }

    await this.sendVerification(user.id, user.email);
    return { success: true as const };
  }

  async verifyEmail(token: string) {
    const record = await this.tokensRepo.findVerificationToken(this.tokens.hashToken(token));

    if (!record || record.usedAt || record.expiresAt.getTime() <= Date.now()) {
      throw new AppError('Invalid or expired verification token', 'BAD_REQUEST');
    }

    const user = await this.users.markEmailVerified(record.userId);
    await this.tokensRepo.markVerificationTokenUsed(record.id);
    return toPublicUser(user);
  }

  async requestPasswordReset(email: string) {
    const user = await this.users.findByEmail(email);

    if (user) {
      const token = this.tokens.createToken();
      await this.tokensRepo.createPasswordResetToken({
        userId: user.id,
        tokenHash: this.tokens.hashToken(token),
        expiresAt: new Date(Date.now() + RESET_DURATION_MS),
      });
      await this.mail.sendPasswordResetEmail(user.email, token);
    }

    return {
      success: true as const,
      message: 'If an account exists for that email, a reset link has been sent.',
    };
  }

  async resetPassword(input: { token: string; password: string }, res: Response) {
    const record = await this.tokensRepo.findPasswordResetToken(this.tokens.hashToken(input.token));

    if (!record || record.usedAt || record.expiresAt.getTime() <= Date.now()) {
      throw new AppError('Invalid or expired reset token', 'BAD_REQUEST');
    }

    const user = await this.users.updatePassword(
      record.userId,
      await this.passwords.hash(input.password),
    );
    await this.tokensRepo.markPasswordResetTokenUsed(record.id);
    await this.sessions.deleteAllUserSessions(user.id);
    await this.sessions.createSession(user.id, res);

    return toPublicUser(user);
  }

  async changePassword(
    userId: string,
    input: { currentPassword: string; newPassword: string },
  ) {
    const user = await this.users.findById(userId);
    if (!user) {
      throw new AppError('User not found', 'NOT_FOUND');
    }

    const matches = await this.passwords.verify(user.passwordHash, input.currentPassword);
    if (!matches) {
      throw new AppError('Current password is incorrect', 'BAD_REQUEST');
    }

    await this.users.updatePassword(user.id, await this.passwords.hash(input.newPassword));
    return { success: true as const };
  }

  private async sendVerification(userId: string, email: string) {
    const token = this.tokens.createToken();
    await this.tokensRepo.createVerificationToken({
      userId,
      tokenHash: this.tokens.hashToken(token),
      expiresAt: new Date(Date.now() + VERIFICATION_DURATION_MS),
    });
    await this.mail.sendVerificationEmail(email, token);
  }
}
