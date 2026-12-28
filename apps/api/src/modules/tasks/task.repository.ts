import type { PrismaClient, Task } from '../../generated/prisma/client';

export class TaskRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findByIdForOrganization(id: string, organizationId: string) {
    return this.prisma.task.findFirst({
      where: { id, organizationId },
    });
  }

  listByProject(organizationId: string, projectId: string) {
    return this.prisma.task.findMany({
      where: { organizationId, projectId, parentTaskId: null },
      orderBy: { createdAt: 'desc' },
    });
  }

  listSubtasks(organizationId: string, parentTaskId: string) {
    return this.prisma.task.findMany({
      where: { organizationId, parentTaskId },
      orderBy: { createdAt: 'asc' },
    });
  }

  create(data: {
    organizationId: string;
    projectId: string;
    parentTaskId?: string;
    title: string;
    description?: string;
    createdByUserId: string;
  }) {
    return this.prisma.task.create({ data });
  }

  delete(id: string) {
    return this.prisma.task.delete({ where: { id } });
  }

  update(
    id: string,
    data: {
      title?: string;
      description?: string | null;
      status?: Task['status'];
      priority?: Task['priority'];
      dueDate?: Date | null;
      assigneeUserId?: string | null;
      completedAt?: Date | null;
    },
  ) {
    return this.prisma.task.update({
      where: { id },
      data,
    });
  }

  unassignUserInProject(projectId: string, userId: string) {
    return this.prisma.task.updateMany({
      where: { projectId, assigneeUserId: userId },
      data: { assigneeUserId: null },
    });
  }

  unassignUserInOrganization(organizationId: string, userId: string) {
    return this.prisma.task.updateMany({
      where: { organizationId, assigneeUserId: userId },
      data: { assigneeUserId: null },
    });
  }
}

export function toTaskDto(task: Task) {
  return {
    id: task.id,
    organizationId: task.organizationId,
    projectId: task.projectId,
    parentTaskId: task.parentTaskId,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate,
    assigneeUserId: task.assigneeUserId,
    createdByUserId: task.createdByUserId,
    completedAt: task.completedAt,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}
