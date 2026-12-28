import { prisma } from '../../lib/prisma';
import { ProjectMemberRepository } from '../projects/project-member.repository';
import { AuthorizationService } from '../rbac/authorization.service';
import { TeamRepository } from '../teams/team.repository';
import { MembershipRepository } from './membership.repository';
import { MembershipService } from './membership.service';
import { OrganizationRepository } from './organization.repository';
import { OrganizationService } from './organization.service';
import { SlugService } from './slug.service';
import { TenantService } from './tenant.service';

const organizations = new OrganizationRepository(prisma);
const memberships = new MembershipRepository(prisma);
const projectMembers = new ProjectMemberRepository(prisma);
const teams = new TeamRepository(prisma);

export const authorizationService = new AuthorizationService();
export const slugService = new SlugService(organizations);
export const tenantService = new TenantService(organizations, memberships);
export const organizationService = new OrganizationService(
  organizations,
  memberships,
  slugService,
  authorizationService,
);
export const membershipService = new MembershipService(
  memberships,
  authorizationService,
  projectMembers,
  teams,
);
