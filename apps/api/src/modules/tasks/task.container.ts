import { prisma } from '../../lib/prisma';
import { usageLimitService } from '../billing/billing.container';
import { authorizationService } from '../organizations/organization.container';
import { projectAccessService, projectMemberRepository } from '../projects/project.container';
import { TaskRepository } from './task.repository';
import { TaskService } from './task.service';

const tasks = new TaskRepository(prisma);

export const taskService = new TaskService(
  tasks,
  projectAccessService,
  usageLimitService,
  projectMemberRepository,
  authorizationService,
);
export const taskRepository = tasks;
