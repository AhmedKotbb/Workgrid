import type { Prisma, PrismaClient } from '../../generated/prisma/client';

export class ProjectMemberRepository {
  constructor(private readonly prisma: PrismaClient) {}

  find(projectId: string, userId: string) {
    return this.prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } },
    });
  }

  listByProject(projectId: string) {
    return this.prisma.projectMember.findMany({
      where: { projectId },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  delete(projectId: string, userId: string) {
    return this.prisma.projectMember.delete({
      where: { projectId_userId: { projectId, userId } },
    });
  }

  create(
    data: { organizationId: string; projectId: string; userId: string },
    tx: Prisma.TransactionClient | PrismaClient = this.prisma,
  ) {
    return tx.projectMember.create({ data });
  }

  deleteByOrganizationUser(organizationId: string, userId: string) {
    return this.prisma.projectMember.deleteMany({
      where: { organizationId, userId },
    });
  }
}
