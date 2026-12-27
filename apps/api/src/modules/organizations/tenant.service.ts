import { AppError } from '../../lib/errors';
import { MembershipRepository } from './membership.repository';
import { OrganizationRepository } from './organization.repository';

export class TenantService {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly memberships: MembershipRepository,
  ) {}

  async resolve(organizationSlug: string, userId: string) {
    const organization = await this.organizations.findBySlug(organizationSlug);

    if (!organization || organization.status !== 'active') {
      throw new AppError('Organization not found', 'NOT_FOUND');
    }

    const membership = await this.memberships.find(organization.id, userId);
    if (!membership) {
      throw new AppError('Organization not found', 'NOT_FOUND');
    }

    return { organization, membership };
  }
}
