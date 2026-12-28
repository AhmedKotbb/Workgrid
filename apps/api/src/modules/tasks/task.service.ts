import type { OrganizationRole } from '../../generated/prisma/client';
import { AppError } from '../../lib/errors';
import { UsageLimitService } from '../billing/usage-limit.service';
import { ProjectAccessService } from '../projects/project-access.service';
import { ProjectMemberRepository } from '../projects/project-member.repository';
import { AuthorizationService } from '../rbac/authorization.service';
import { TaskRepository, toTaskDto } from './task.repository';

export class TaskService {
  constructor(
    private readonly tasks: TaskRepository,
    private readonly access: ProjectAccessService,
    private readonly usageLimits: UsageLimitService,
    private readonly projectMembers: ProjectMemberRepository,
    private readonly authorization: AuthorizationService,
  ) {}

  async create(
    organizationId: string,
    userId: string,
    role: OrganizationRole,
    input: { projectId: string; title: string; description?: string; parentTaskId?: string },
  ) {
    const { project } = await this.access.requireVisibleProject(
      organizationId,
      input.projectId,
      userId,
      role,
    );
    this.access.assertProjectWritable(project);
    await this.usageLimits.assertCanCreateTask(organizationId, project.id);

    if (input.parentTaskId) {
      const parent = await this.tasks.findByIdForOrganization(input.parentTaskId, organizationId);
      if (!parent || parent.projectId !== project.id) {
        throw new AppError('Parent task not found', 'NOT_FOUND');
      }
      if (parent.parentTaskId) {
        throw new AppError('Subtasks cannot have their own subtasks', 'BAD_REQUEST');
      }
    }

    const task = await this.tasks.create({
      organizationId,
      projectId: project.id,
      parentTaskId: input.parentTaskId,
      title: input.title,
      description: input.description,
      createdByUserId: userId,
    });

    return toTaskDto(task);
  }

  async listByProject(
    organizationId: string,
    projectId: string,
    userId: string,
    role: OrganizationRole,
  ) {
    await this.access.requireVisibleProject(organizationId, projectId, userId, role);
    const tasks = await this.tasks.listByProject(organizationId, projectId);
    return tasks.map(toTaskDto);
  }

  async get(organizationId: string, taskId: string, userId: string, role: OrganizationRole) {
    const task = await this.requireVisibleTask(organizationId, taskId, userId, role);
    const subtasks = await this.tasks.listSubtasks(organizationId, task.id);
    return {
      ...toTaskDto(task),
      subtasks: subtasks.map(toTaskDto),
    };
  }

  async update(
    organizationId: string,
    taskId: string,
    userId: string,
    role: OrganizationRole,
    input: {
      title?: string;
      description?: string | null;
      status?: 'todo' | 'in_progress' | 'in_review' | 'done';
      priority?: 'low' | 'medium' | 'high' | 'urgent';
      dueDate?: Date | null;
    },
  ) {
    const task = await this.requireVisibleTask(organizationId, taskId, userId, role);
    const { project } = await this.access.requireVisibleProject(
      organizationId,
      task.projectId,
      userId,
      role,
    );
    this.access.assertProjectWritable(project);

    const completedAt =
      input.status === undefined
        ? undefined
        : input.status === 'done'
          ? task.completedAt ?? new Date()
          : null;

    return toTaskDto(
      await this.tasks.update(task.id, {
        ...input,
        completedAt,
      }),
    );
  }

  async assign(
    organizationId: string,
    taskId: string,
    userId: string,
    role: OrganizationRole,
    assigneeUserId: string | null,
  ) {
    const task = await this.requireVisibleTask(organizationId, taskId, userId, role);
    const { project } = await this.access.requireVisibleProject(
      organizationId,
      task.projectId,
      userId,
      role,
    );
    this.access.assertProjectWritable(project);

    if (assigneeUserId) {
      const membership = await this.projectMembers.find(project.id, assigneeUserId);
      if (!membership) {
        throw new AppError('Assignee must be a project member', 'BAD_REQUEST');
      }
    }

    return toTaskDto(await this.tasks.update(task.id, { assigneeUserId }));
  }

  async delete(organizationId: string, taskId: string, userId: string, role: OrganizationRole) {
    const task = await this.requireVisibleTask(organizationId, taskId, userId, role);
    const { project, membership } = await this.access.requireVisibleProject(
      organizationId,
      task.projectId,
      userId,
      role,
    );
    this.access.assertProjectWritable(project);
    this.authorization.assertCanDeleteTask(role, task, userId, membership);
    await this.tasks.delete(task.id);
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
}
