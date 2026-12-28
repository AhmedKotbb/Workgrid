import { AppError } from '../../lib/errors';
import { OrganizationRepository } from '../organizations/organization.repository';

export class AdminOrganizationService {
  constructor(private readonly organizations: OrganizationRepository) {}

  async list() {
    const organizations = await this.organizations.listForAdmin();
    return organizations.map((organization) => ({
      id: organization.id,
      name: organization.name,
      slug: organization.slug,
      status: organization.status,
      plan: {
        id: organization.plan.id,
        code: organization.plan.code,
        name: organization.plan.name,
      },
      memberCount: organization._count.members,
      createdAt: organization.createdAt,
    }));
  }

  async get(organizationId: string) {
    const organization = await this.organizations.findForAdmin(organizationId);
    if (!organization) {
      throw new AppError('Organization not found', 'NOT_FOUND');
    }

    return {
      id: organization.id,
      name: organization.name,
      slug: organization.slug,
      status: organization.status,
      plan: {
        id: organization.plan.id,
        code: organization.plan.code,
        name: organization.plan.name,
      },
      memberCount: organization._count.members,
      createdAt: organization.createdAt,
      members: organization.members.map((member) => ({
        id: member.id,
        userId: member.userId,
        role: member.role,
        user: member.user,
      })),
    };
  }

  async suspend(organizationId: string) {
    const organization = await this.organizations.findById(organizationId);
    if (!organization) {
      throw new AppError('Organization not found', 'NOT_FOUND');
    }

    if (organization.status === 'deleted') {
      throw new AppError('Deleted organizations can only be restored', 'BAD_REQUEST');
    }

    if (organization.status === 'suspended') {
      throw new AppError('Organization is already suspended', 'BAD_REQUEST');
    }

    await this.organizations.setStatus(organization.id, 'suspended', null);
    return this.get(organization.id);
  }

  async restore(organizationId: string) {
    const organization = await this.organizations.findById(organizationId);
    if (!organization) {
      throw new AppError('Organization not found', 'NOT_FOUND');
    }

    if (organization.status === 'active') {
      throw new AppError('Organization is already active', 'BAD_REQUEST');
    }

    await this.organizations.setStatus(organization.id, 'active', null);
    return this.get(organization.id);
  }
}
