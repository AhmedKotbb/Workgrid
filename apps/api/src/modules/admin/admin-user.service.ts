import { AppError } from '../../lib/errors';
import { UserRepository } from '../users/user.repository';

export class AdminUserService {
  constructor(private readonly users: UserRepository) {}

  async list() {
    const users = await this.users.listForAdmin();
    return users.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerifiedAt: user.emailVerifiedAt,
      isSuperAdmin: user.isSuperAdmin,
      organizationCount: user._count.memberships,
      createdAt: user.createdAt,
    }));
  }

  async get(userId: string) {
    const user = await this.users.findForAdmin(userId);
    if (!user) {
      throw new AppError('User not found', 'NOT_FOUND');
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerifiedAt: user.emailVerifiedAt,
      isSuperAdmin: user.isSuperAdmin,
      organizationCount: user._count.memberships,
      createdAt: user.createdAt,
      memberships: user.memberships.map((membership) => ({
        id: membership.id,
        role: membership.role,
        organization: membership.organization,
      })),
    };
  }
}
