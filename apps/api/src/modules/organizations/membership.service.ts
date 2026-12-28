import type { OrganizationRole } from '../../generated/prisma/client';
import { AppError } from '../../lib/errors';
import { AuthorizationService } from '../rbac/authorization.service';
import { prisma } from '../../lib/prisma';
import { ProjectMemberRepository } from '../projects/project-member.repository';
import { TeamRepository } from '../teams/team.repository';
import { MembershipRepository } from './membership.repository';

export class MembershipService {
  constructor(
    private readonly memberships: MembershipRepository,
    private readonly authorization: AuthorizationService,
    private readonly projectMembers: ProjectMemberRepository,
    private readonly teams: TeamRepository,
  ) {}

  listMembers(organizationId: string) {
    return this.memberships.listByOrganization(organizationId);
  }

  async updateRole(
    organizationId: string,
    actorRole: OrganizationRole,
    targetUserId: string,
    role: OrganizationRole,
  ) {
    this.authorization.assertCanManageMembers(actorRole);

    if (role === 'owner') {
      throw new AppError('Owner can only be changed by transferring ownership', 'BAD_REQUEST');
    }

    const target = await this.memberships.find(organizationId, targetUserId);
    if (!target) {
      throw new AppError('Member not found', 'NOT_FOUND');
    }

    if (target.role === 'owner') {
      throw new AppError('The organization owner role cannot be changed', 'FORBIDDEN');
    }

    return this.memberships.updateRole(organizationId, targetUserId, role);
  }

  async removeMember(
    organizationId: string,
    actorRole: OrganizationRole,
    targetUserId: string,
  ) {
    const target = await this.memberships.find(organizationId, targetUserId);
    if (!target) {
      throw new AppError('Member not found', 'NOT_FOUND');
    }

    this.authorization.assertCanRemoveMember(actorRole, target.role);
    await this.cleanupMemberAccess(organizationId, targetUserId);
    await this.memberships.delete(organizationId, targetUserId);
    return { success: true as const };
  }

  async leave(organizationId: string, userId: string, role: OrganizationRole) {
    this.authorization.assertCanLeave(role);
    await this.cleanupMemberAccess(organizationId, userId);
    await this.memberships.delete(organizationId, userId);
    return { success: true as const };
  }

  async cleanupMemberAccess(organizationId: string, userId: string) {
    await this.projectMembers.deleteByOrganizationUser(organizationId, userId);
    await this.teams.deleteMembersByOrganizationUser(organizationId, userId);
    await prisma.task.updateMany({
      where: { organizationId, assigneeUserId: userId },
      data: { assigneeUserId: null },
    });
  }
}
