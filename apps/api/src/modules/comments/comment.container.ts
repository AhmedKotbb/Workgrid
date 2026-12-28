import { prisma } from '../../lib/prisma';
import { authorizationService } from '../organizations/organization.container';
import { notificationService } from '../notifications/notification.container';
import { projectAccessService } from '../projects/project.container';
import { taskRepository } from '../tasks/task.container';
import { CommentRepository } from './comment.repository';
import { CommentService } from './comment.service';

const comments = new CommentRepository(prisma);

export const commentService = new CommentService(
  comments,
  taskRepository,
  projectAccessService,
  authorizationService,
  notificationService,
);
