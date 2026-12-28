import type { OrganizationRole, PrismaClient } from '../../generated/prisma/client';

export class MembershipRepository {
  constructor(private readonly prisma: PrismaClient) {}

  find(organizationId: string, userId: string) {
    return this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: { organizationId, userId },
      },
    });
  }

  listByUser(userId: string) {
    return this.prisma.organizationMember.findMany({
      where: {
        userId,
        organization: { status: 'active' },
      },
      include: {
        organization: { include: { plan: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  listByOrganization(organizationId: string) {
    return this.prisma.organizationMember.findMany({
      where: { organizationId },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  countByOrganization(organizationId: string) {
    return this.prisma.organizationMember.count({ where: { organizationId } });
  }

  create(data: { organizationId: string; userId: string; role: OrganizationRole }) {
    return this.prisma.organizationMember.create({ data });
  }

  updateRole(organizationId: string, userId: string, role: OrganizationRole) {
    return this.prisma.organizationMember.update({
      where: {
        organizationId_userId: { organizationId, userId },
      },
      data: { role },
    });
  }

  delete(organizationId: string, userId: string) {
    return this.prisma.organizationMember.delete({
      where: {
        organizationId_userId: { organizationId, userId },
      },
    });
  }
}
