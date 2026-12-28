import type { PrismaClient } from '../../generated/prisma/client';

export class UsageRepository {
  constructor(private readonly prisma: PrismaClient) {}

  countMembers(organizationId: string) {
    return this.prisma.organizationMember.count({
      where: { organizationId },
    });
  }

  countProjects(organizationId: string) {
    return this.prisma.project.count({
      where: { organizationId },
    });
  }

  countTasksForProject(organizationId: string, projectId: string) {
    return this.prisma.task.count({
      where: { organizationId, projectId },
    });
  }

  findOrganizationPlan(organizationId: string) {
    return this.prisma.organization.findUnique({
      where: { id: organizationId },
      include: { plan: true },
    });
  }

  listActivePlans() {
    return this.prisma.plan.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  }
}
