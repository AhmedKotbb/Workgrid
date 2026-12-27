import type { PrismaClient } from '../../generated/prisma/client';

export class UsageRepository {
  constructor(private readonly prisma: PrismaClient) {}

  countMembers(organizationId: string) {
    return this.prisma.organizationMember.count({
      where: { organizationId },
    });
  }

  countProjects(_organizationId: string) {
    // Project tables are added in WG-7. Until then usage is zero.
    return Promise.resolve(0);
  }

  countTasksForProject(_organizationId: string, _projectId: string) {
    // Task tables are added in WG-8. Until then usage is zero.
    return Promise.resolve(0);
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
