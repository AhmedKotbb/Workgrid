import { prisma } from '../../lib/prisma';
import { usageLimitService } from '../billing/billing.container';
import { MembershipRepository } from '../organizations/membership.repository';
import { notificationService } from '../notifications/notification.container';
import { authorizationService } from '../organizations/organization.container';
import { ProjectAccessService } from './project-access.service';
import { ProjectMemberRepository } from './project-member.repository';
import { ProjectRepository } from './project.repository';
import { ProjectService } from './project.service';

const projects = new ProjectRepository(prisma);
const members = new ProjectMemberRepository(prisma);
const organizationMembers = new MembershipRepository(prisma);

export const projectAccessService = new ProjectAccessService(
  projects,
  members,
  authorizationService,
);
export const projectService = new ProjectService(
  projects,
  members,
  projectAccessService,
  usageLimitService,
  organizationMembers,
  authorizationService,
  notificationService,
);
export const projectMemberRepository = members;
