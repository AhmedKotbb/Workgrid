import { prisma } from '../../lib/prisma';
import { MembershipRepository } from '../organizations/membership.repository';
import { authorizationService } from '../organizations/organization.container';
import { ProjectRepository } from '../projects/project.repository';
import { taskRepository } from '../tasks/task.container';
import { DashboardService } from './dashboard.service';

const projects = new ProjectRepository(prisma);
const memberships = new MembershipRepository(prisma);

export const dashboardService = new DashboardService(
  taskRepository,
  projects,
  memberships,
  authorizationService,
);
