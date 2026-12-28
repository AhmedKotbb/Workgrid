import type { Label, PrismaClient } from '../../generated/prisma/client';

export class LabelRepository {
  constructor(private readonly prisma: PrismaClient) {}

  listByProject(organizationId: string, projectId: string) {
    return this.prisma.label.findMany({
      where: { organizationId, projectId },
      orderBy: { name: 'asc' },
    });
  }

  findByIdForOrganization(id: string, organizationId: string) {
    return this.prisma.label.findFirst({
      where: { id, organizationId },
    });
  }

  findByProjectAndName(projectId: string, name: string) {
    return this.prisma.label.findUnique({
      where: { projectId_name: { projectId, name } },
    });
  }

  create(data: {
    organizationId: string;
    projectId: string;
    name: string;
    color: string;
  }) {
    return this.prisma.label.create({ data });
  }

  update(id: string, data: { name?: string; color?: string }) {
    return this.prisma.label.update({ where: { id }, data });
  }

  delete(id: string) {
    return this.prisma.label.delete({ where: { id } });
  }

  findTaskLabel(taskId: string, labelId: string) {
    return this.prisma.taskLabel.findUnique({
      where: { taskId_labelId: { taskId, labelId } },
    });
  }

  addTaskLabel(data: { organizationId: string; taskId: string; labelId: string }) {
    return this.prisma.taskLabel.create({ data });
  }

  removeTaskLabel(taskId: string, labelId: string) {
    return this.prisma.taskLabel.delete({
      where: { taskId_labelId: { taskId, labelId } },
    });
  }

  listForTask(taskId: string) {
    return this.prisma.taskLabel.findMany({
      where: { taskId },
      include: { label: true },
    });
  }
}

export function toLabelDto(label: Label) {
  return {
    id: label.id,
    organizationId: label.organizationId,
    projectId: label.projectId,
    name: label.name,
    color: label.color,
    createdAt: label.createdAt,
    updatedAt: label.updatedAt,
  };
}
