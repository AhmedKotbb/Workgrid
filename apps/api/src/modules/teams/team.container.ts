import { prisma } from '../../lib/prisma';
import { MembershipRepository } from '../organizations/membership.repository';
import { notificationService } from '../notifications/notification.container';
import { authorizationService } from '../organizations/organization.container';
import {
  projectAccessService,
  projectMemberRepository,
} from '../projects/project.container';
import { ProjectTeamRepository } from './project-team.repository';
import { TeamRepository } from './team.repository';
import { TeamService } from './team.service';

const teams = new TeamRepository(prisma);
const projectTeams = new ProjectTeamRepository(prisma);
const organizationMembers = new MembershipRepository(prisma);

export const teamRepository = teams;
export const teamService = new TeamService(
  teams,
  projectTeams,
  projectMemberRepository,
  organizationMembers,
  projectAccessService,
  authorizationService,
  notificationService,
);
