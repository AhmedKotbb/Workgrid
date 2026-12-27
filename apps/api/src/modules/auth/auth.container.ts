import { prisma } from '../../lib/prisma';
import { PasswordService } from '../../lib/password.service';
import { TokenService } from '../../lib/token.service';
import { MailService } from '../mail/mail.service';
import { UserRepository } from '../users/user.repository';
import { UserService } from '../users/user.service';
import { AuthTokenRepository } from './auth-token.repository';
import { AuthService } from './auth.service';
import { SessionRepository } from './session.repository';
import { SessionService } from './session.service';

const users = new UserRepository(prisma);
const sessions = new SessionRepository(prisma);
const tokensRepo = new AuthTokenRepository(prisma);
const passwords = new PasswordService();
const tokens = new TokenService();
const mail = new MailService();

export const sessionService = new SessionService(sessions, tokens);
export const authService = new AuthService(
  users,
  tokensRepo,
  passwords,
  tokens,
  sessionService,
  mail,
);
export const userService = new UserService(users);
