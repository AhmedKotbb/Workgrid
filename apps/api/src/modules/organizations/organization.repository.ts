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

  listForAdmin() {
    return this.prisma.organization.findMany({
      include: {
        plan: true,
        _count: { select: { members: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  findForAdmin(id: string) {
    return this.prisma.organization.findUnique({
      where: { id },
      include: {
        plan: true,
        members: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
        _count: { select: { members: true } },
      },
    });
  }

  setStatus(id: string, status: OrganizationStatus, deletedAt: Date | null) {
    return this.prisma.organization.update({
      where: { id },
      data: { status, deletedAt },
    });
  }
}
