import { prisma } from '../../lib/prisma';
import { OrganizationRepository } from '../organizations/organization.repository';
import { UserRepository } from '../users/user.repository';
import { AdminOrganizationService } from './admin-organization.service';
import { AdminUserService } from './admin-user.service';

const organizations = new OrganizationRepository(prisma);
const users = new UserRepository(prisma);

export const adminOrganizationService = new AdminOrganizationService(organizations);
export const adminUserService = new AdminUserService(users);
