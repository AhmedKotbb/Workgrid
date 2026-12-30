import type { OrganizationRole } from '../../generated/prisma/client';
import { AppError } from '../../lib/errors';
import { UsageLimitService } from '../billing/usage-limit.service';
import { ProjectAccessService } from '../projects/project-access.service';
import { ProjectMemberRepository } from '../projects/project-member.repository';
import { LabelRepository } from '../labels/label.repository';
import { NotificationService } from '../notifications/notification.service';
import { AuthorizationService } from '../rbac/authorization.service';
import { TaskRepository, toTaskDto, toTaskListDto, type TaskListFilters } from './task.repository';

export class TaskService {
  constructor(
    private readonly tasks: TaskRepository,
    private readonly access: ProjectAccessService,
    private readonly usageLimits: UsageLimitService,
    private readonly projectMembers: ProjectMemberRepository,
    private readonly authorization: AuthorizationService,
    private readonly labels: LabelRepository,
    private readonly notifications: NotificationService,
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
    filters: TaskListFilters = {},
  ) {
    await this.access.requireVisibleProject(organizationId, projectId, userId, role);

    if (filters.unassigned && filters.assigneeUserId) {
      throw new AppError('Choose either an assignee or unassigned tasks', 'BAD_REQUEST');
    }

    if (filters.dueDateFrom && filters.dueDateTo && filters.dueDateFrom > filters.dueDateTo) {
      throw new AppError('dueDateFrom must be on or before dueDateTo', 'BAD_REQUEST');
    }

    if (filters.labelId) {
      const label = await this.labels.findByIdForOrganization(filters.labelId, organizationId);
      if (!label || label.projectId !== projectId) {
        throw new AppError('Invalid filter', 'BAD_REQUEST');
      }
    }

    const tasks = await this.tasks.listByProject(organizationId, projectId, {
      ...filters,
      dueDateTo: filters.dueDateTo ? endOfUtcDay(filters.dueDateTo) : undefined,
    });
    return tasks.map(toTaskListDto);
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
          ? (task.completedAt ?? new Date())
          : null;

    return toTaskDto(
      await this.tasks.update(task.id, {
        ...input,
        completedAt,
      }),
    );
  }

  async updateStatus(
    organizationId: string,
    taskId: string,
    userId: string,
    role: OrganizationRole,
    status: 'todo' | 'in_progress' | 'in_review' | 'done',
  ) {
    return this.update(organizationId, taskId, userId, role, { status });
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

    const updated = await this.tasks.update(task.id, { assigneeUserId });

    if (assigneeUserId && assigneeUserId !== task.assigneeUserId) {
      await this.notifications.notify({
        recipientUserId: assigneeUserId,
        actorUserId: userId,
        organizationId,
        type: 'task_assigned',
        title: 'Task assigned',
        body: `You were assigned to ${updated.title}.`,
        projectId: project.id,
        taskId: updated.id,
      });
    }

    return toTaskDto(updated);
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

function endOfUtcDay(value: Date) {
  return new Date(
    Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate(), 23, 59, 59, 999),
  );
}
