import type { OrganizationStatus, Prisma, PrismaClient } from '../../generated/prisma/client';

export class OrganizationRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findBySlug(slug: string) {
    return this.prisma.organization.findUnique({
      where: { slug },
      include: { plan: true },
    });
  }

  findById(id: string) {
    return this.prisma.organization.findUnique({
      where: { id },
      include: { plan: true },
    });
  }

  findFreePlan() {
    return this.prisma.plan.findUnique({ where: { code: 'free' } });
  }

  create(data: Prisma.OrganizationCreateInput) {
    return this.prisma.organization.create({
      data,
      include: { plan: true },
    });
  }

  update(id: string, data: Prisma.OrganizationUpdateInput) {
    return this.prisma.organization.update({
      where: { id },
      data,
      include: { plan: true },
    });
  }

  setStatus(id: string, status: OrganizationStatus, deletedAt: Date | null) {
    return this.prisma.organization.update({
      where: { id },
      data: { status, deletedAt },
    });
  }
}
