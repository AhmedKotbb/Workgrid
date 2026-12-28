import { prisma } from '../../lib/prisma';
import { MembershipRepository } from '../organizations/membership.repository';
import { OrganizationRepository } from '../organizations/organization.repository';
import { UserRepository } from '../users/user.repository';
import { NotificationRepository } from './notification.repository';
import { NotificationService } from './notification.service';

const notifications = new NotificationRepository(prisma);
const users = new UserRepository(prisma);
const organizations = new OrganizationRepository(prisma);
const memberships = new MembershipRepository(prisma);

export const notificationService = new NotificationService(
  notifications,
  users,
  organizations,
  memberships,
);
