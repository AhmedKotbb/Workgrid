import type { OrganizationRole } from '../../generated/prisma/client';
import { AppError } from '../../lib/errors';
import { NotificationService } from '../notifications/notification.service';
import { ProjectAccessService } from '../projects/project-access.service';
import { AuthorizationService } from '../rbac/authorization.service';
import { TaskRepository } from '../tasks/task.repository';
import { CommentRepository, toCommentDto } from './comment.repository';

export class CommentService {
  constructor(
    private readonly comments: CommentRepository,
    private readonly tasks: TaskRepository,
    private readonly access: ProjectAccessService,
    private readonly authorization: AuthorizationService,
    private readonly notifications: NotificationService,
  ) {}

  async listByTask(
    organizationId: string,
    taskId: string,
    userId: string,
    role: OrganizationRole,
  ) {
    const task = await this.requireVisibleTask(organizationId, taskId, userId, role);
    const comments = await this.comments.listByTask(organizationId, task.id);
    return comments.map(toCommentDto);
  }

  async create(
    organizationId: string,
    taskId: string,
    userId: string,
    role: OrganizationRole,
    body: string,
  ) {
    const task = await this.requireVisibleTask(organizationId, taskId, userId, role);
    const { project } = await this.access.requireVisibleProject(
      organizationId,
      task.projectId,
      userId,
      role,
    );
    this.access.assertProjectWritable(project);

    const comment = await this.comments.create({
      organizationId,
      projectId: project.id,
      taskId: task.id,
      authorUserId: userId,
      body,
    });

    if (task.assigneeUserId) {
      await this.notifications.notify({
        recipientUserId: task.assigneeUserId,
        actorUserId: userId,
        organizationId,
        type: 'comment_on_assigned_task',
        title: 'New comment',
        body: `A comment was added to ${task.title}.`,
        projectId: project.id,
        taskId: task.id,
      });
    }

    return toCommentDto(comment);
  }

  async update(
    organizationId: string,
    commentId: string,
    userId: string,
    role: OrganizationRole,
    body: string,
  ) {
    const comment = await this.requireVisibleComment(organizationId, commentId, userId, role);
    const { project } = await this.access.requireVisibleProject(
      organizationId,
      comment.projectId,
      userId,
      role,
    );
    this.access.assertProjectWritable(project);

    if (comment.authorUserId !== userId) {
      throw new AppError('You can only edit your own comments', 'FORBIDDEN');
    }

    return toCommentDto(await this.comments.update(comment.id, body));
  }

  async delete(
    organizationId: string,
    commentId: string,
    userId: string,
    role: OrganizationRole,
  ) {
    const comment = await this.requireVisibleComment(organizationId, commentId, userId, role);
    const { project } = await this.access.requireVisibleProject(
      organizationId,
      comment.projectId,
      userId,
      role,
    );
    this.access.assertProjectWritable(project);

    if (comment.authorUserId !== userId) {
      this.authorization.assertOwnerOrAdmin(role);
    }

    await this.comments.delete(comment.id);
    return { success: true as const };
  }

  private async requireVisibleTask(
    organizationId: string,
    taskId: string,
    userId: string,
    role: OrganizationRole,
  ) {
    const task = await this.tasks.findByIdForOrganization(taskId, organizationId);
    if (!task) {
      throw new AppError('Task not found', 'NOT_FOUND');
    }

    await this.access.requireVisibleProject(organizationId, task.projectId, userId, role);
    return task;
  }

  private async requireVisibleComment(
    organizationId: string,
    commentId: string,
    userId: string,
    role: OrganizationRole,
  ) {
    const comment = await this.comments.findByIdForOrganization(commentId, organizationId);
    if (!comment) {
      throw new AppError('Comment not found', 'NOT_FOUND');
    }

    await this.access.requireVisibleProject(organizationId, comment.projectId, userId, role);
    return comment;
  }
}
