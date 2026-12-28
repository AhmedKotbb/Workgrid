import { prisma } from '../../lib/prisma';
import { TokenService } from '../../lib/token.service';
import { MailService } from '../mail/mail.service';
import { usageLimitService } from '../billing/billing.container';
import { authorizationService } from '../organizations/organization.container';
import { notificationService } from '../notifications/notification.container';
import { MembershipRepository } from '../organizations/membership.repository';
import { UserRepository } from '../users/user.repository';
import { InvitationRepository } from './invitation.repository';
import { InvitationService } from './invitation.service';

const invitations = new InvitationRepository(prisma);
const memberships = new MembershipRepository(prisma);
const users = new UserRepository(prisma);
const tokens = new TokenService();
const mail = new MailService();

export const invitationService = new InvitationService(
  invitations,
  memberships,
  users,
  tokens,
  mail,
  authorizationService,
  usageLimitService,
  notificationService,
);
