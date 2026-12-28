import type { Prisma, PrismaClient, Project } from '../../generated/prisma/client';

export class ProjectRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findByIdForOrganization(id: string, organizationId: string) {
    return this.prisma.project.findFirst({
      where: { id, organizationId },
    });
  }

  listVisible(organizationId: string, userId: string, canSeeAll: boolean, archived: boolean) {
    return this.prisma.project.findMany({
      where: {
        organizationId,
        isArchived: archived,
        ...(canSeeAll ? {} : { members: { some: { userId } } }),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  countByStatus(organizationId: string) {
    return this.prisma.project.groupBy({
      by: ['status'],
      where: { organizationId, isArchived: false },
      _count: { _all: true },
    });
  }

  setArchived(id: string, isArchived: boolean, archivedAt: Date | null) {
    return this.prisma.project.update({
      where: { id },
      data: { isArchived, archivedAt },
    });
  }

  delete(id: string) {
    return this.prisma.project.delete({ where: { id } });
  }

  update(
    id: string,
    data: {
      name?: string;
      description?: string | null;
      status?: Project['status'];
      priority?: Project['priority'];
      deadline?: Date | null;
    },
  ) {
    return this.prisma.project.update({
      where: { id },
      data,
    });
  }

  create(
    data: {
      organizationId: string;
      name: string;
      description?: string;
      createdByUserId: string;
    },
    tx: Prisma.TransactionClient | PrismaClient = this.prisma,
  ) {
    return tx.project.create({ data });
  }
}

export function toProjectDto(project: Project) {
  return {
    id: project.id,
    organizationId: project.organizationId,
    name: project.name,
    description: project.description,
    status: project.status,
    priority: project.priority,
    deadline: project.deadline,
    isArchived: project.isArchived,
    archivedAt: project.archivedAt,
    createdByUserId: project.createdByUserId,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  };
}
