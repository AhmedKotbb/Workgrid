import { prisma } from '../../lib/prisma';
import { AppError } from '../../lib/errors';
import { AuthorizationService } from '../rbac/authorization.service';
import { MembershipRepository } from './membership.repository';
import { OrganizationRepository } from './organization.repository';
import { SlugService } from './slug.service';

export class OrganizationService {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly memberships: MembershipRepository,
    private readonly slugs: SlugService,
    private readonly authorization: AuthorizationService,
  ) {}

  async create(userId: string, input: { name: string; slug?: string }) {
    const freePlan = await this.organizations.findFreePlan();
    if (!freePlan) {
      throw new AppError('Free plan is not configured', 'INTERNAL_SERVER_ERROR');
    }

    const slug = await this.slugs.createUniqueSlug(input.name, input.slug);

    return prisma.$transaction(async (tx) => {
      const organization = await tx.organization.create({
        data: {
          name: input.name,
          slug,
          status: 'active',
          ownerUserId: userId,
          planId: freePlan.id,
        },
        include: { plan: true },
      });

      await tx.organizationMember.create({
        data: {
          organizationId: organization.id,
          userId,
          role: 'owner',
        },
      });

      return organization;
    });
  }

  listMine(userId: string) {
    return this.memberships.listByUser(userId);
  }

  async update(
    organizationId: string,
    role: Parameters<AuthorizationService['assertCanUpdateSettings']>[0],
    input: { name?: string; slug?: string; description?: string | null },
  ) {
    this.authorization.assertCanUpdateSettings(role);

    if (input.slug) {
      this.slugs.assertValid(input.slug);
      const existing = await this.organizations.findBySlug(input.slug);
      if (existing && existing.id !== organizationId) {
        throw new AppError('That slug is already in use', 'CONFLICT');
      }
    }

    return this.organizations.update(organizationId, {
      name: input.name,
      slug: input.slug,
      description: input.description,
    });
  }

  async transferOwnership(
    organizationId: string,
    actorUserId: string,
    actorRole: Parameters<AuthorizationService['assertCanTransferOwnership']>[0],
    targetUserId: string,
  ) {
    this.authorization.assertCanTransferOwnership(actorRole);

    const target = await this.memberships.find(organizationId, targetUserId);
    if (!target) {
      throw new AppError('Member not found', 'NOT_FOUND');
    }

    await prisma.$transaction(async (tx) => {
      await tx.organizationMember.update({
        where: { organizationId_userId: { organizationId, userId: targetUserId } },
        data: { role: 'owner' },
      });
      await tx.organizationMember.update({
        where: { organizationId_userId: { organizationId, userId: actorUserId } },
        data: { role: 'admin' },
      });
      await tx.organization.update({
        where: { id: organizationId },
        data: { ownerUserId: targetUserId },
      });
    });

    return { success: true as const };
  }

  async softDelete(
    organizationId: string,
    role: Parameters<AuthorizationService['assertCanDeleteOrganization']>[0],
  ) {
    this.authorization.assertCanDeleteOrganization(role);
    await this.organizations.setStatus(organizationId, 'deleted', new Date());
    return { success: true as const };
  }
}
