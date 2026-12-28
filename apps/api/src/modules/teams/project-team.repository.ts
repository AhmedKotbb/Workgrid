import type { Prisma, PrismaClient } from '../../generated/prisma/client';

export class ProjectTeamRepository {
  constructor(private readonly prisma: PrismaClient) {}

  find(projectId: string, teamId: string) {
    return this.prisma.projectTeam.findUnique({
      where: { projectId_teamId: { projectId, teamId } },
    });
  }

  listByProject(organizationId: string, projectId: string) {
    return this.prisma.projectTeam.findMany({
      where: { organizationId, projectId },
      include: { team: true },
      orderBy: { createdAt: 'asc' },
    });
  }

  create(
    data: { organizationId: string; projectId: string; teamId: string },
    tx: Prisma.TransactionClient | PrismaClient = this.prisma,
  ) {
    return tx.projectTeam.create({ data });
  }

  delete(projectId: string, teamId: string) {
    return this.prisma.projectTeam.delete({
      where: { projectId_teamId: { projectId, teamId } },
    });
  }
}
