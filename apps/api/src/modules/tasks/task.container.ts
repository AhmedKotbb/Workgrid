import { prisma } from '../../lib/prisma';
import { usageLimitService } from '../billing/billing.container';
import { LabelRepository } from '../labels/label.repository';
import { notificationService } from '../notifications/notification.container';
import { authorizationService } from '../organizations/organization.container';
import { projectAccessService, projectMemberRepository } from '../projects/project.container';
import { TaskRepository } from './task.repository';
import { TaskService } from './task.service';

const tasks = new TaskRepository(prisma);
const labels = new LabelRepository(prisma);

export const taskService = new TaskService(
  tasks,
  projectAccessService,
  usageLimitService,
  projectMemberRepository,
  authorizationService,
  labels,
  notificationService,
);
export const taskRepository = tasks;
