import type { Prisma, PrismaClient, Task } from '../../generated/prisma/client';

const taskListInclude = {
  assignee: { select: { id: true, name: true, email: true } },
  labels: { include: { label: true } },
} satisfies Prisma.TaskInclude;

export type TaskListRecord = Prisma.TaskGetPayload<{ include: typeof taskListInclude }>;

export type TaskListFilters = {
  status?: Task['status'];
  priority?: Task['priority'];
  assigneeUserId?: string;
  unassigned?: boolean;
  labelId?: string;
  dueDateFrom?: Date;
  dueDateTo?: Date;
  sortBy?: 'dueDate' | 'priority' | 'createdAt' | 'title';
  sortDir?: 'asc' | 'desc';
};

export class TaskRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findByIdForOrganization(id: string, organizationId: string) {
    return this.prisma.task.findFirst({
      where: { id, organizationId },
    });
  }

  listByProject(organizationId: string, projectId: string, filters: TaskListFilters = {}) {
    const sortBy = filters.sortBy ?? 'createdAt';
    const sortDir = filters.sortDir ?? (sortBy === 'createdAt' ? 'desc' : 'asc');

    return this.prisma.task.findMany({
      where: {
        organizationId,
        projectId,
        parentTaskId: null,
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.priority ? { priority: filters.priority } : {}),
        ...(filters.unassigned ? { assigneeUserId: null } : {}),
        ...(filters.assigneeUserId ? { assigneeUserId: filters.assigneeUserId } : {}),
        ...(filters.labelId ? { labels: { some: { labelId: filters.labelId } } } : {}),
        ...(filters.dueDateFrom || filters.dueDateTo
          ? {
              dueDate: {
                ...(filters.dueDateFrom ? { gte: filters.dueDateFrom } : {}),
                ...(filters.dueDateTo ? { lte: filters.dueDateTo } : {}),
              },
            }
          : {}),
      },
      include: taskListInclude,
      orderBy:
        sortBy === 'dueDate'
          ? [{ dueDate: { sort: sortDir, nulls: 'last' } }, { createdAt: 'desc' }]
          : [{ [sortBy]: sortDir }],
    });
  }

  listAssignedOpen(organizationId: string, userId: string) {
    return this.prisma.task.findMany({
      where: {
        organizationId,
        assigneeUserId: userId,
        status: { not: 'done' },
        project: { isArchived: false },
      },
      include: { project: { select: { id: true, name: true } } },
      orderBy: [{ dueDate: { sort: 'asc', nulls: 'last' } }, { createdAt: 'desc' }],
    });
  }

  countByStatus(organizationId: string) {
    return this.prisma.task.groupBy({
      by: ['status'],
      where: {
        organizationId,
        project: { isArchived: false },
      },
      _count: { _all: true },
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

export function toTaskListDto(task: TaskListRecord) {
  return {
    ...toTaskDto(task),
    assignee: task.assignee,
    labels: task.labels.map((item) => ({
      id: item.label.id,
      organizationId: item.label.organizationId,
      projectId: item.label.projectId,
      name: item.label.name,
      color: item.label.color,
      createdAt: item.label.createdAt,
      updatedAt: item.label.updatedAt,
    })),
  };
}
