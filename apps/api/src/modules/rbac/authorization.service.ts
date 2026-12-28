import type { OrganizationRole, Project, ProjectMember, User } from '../../generated/prisma/client';
import { AppError } from '../../lib/errors';

export class AuthorizationService {
  assertOrgRole(role: OrganizationRole, allowed: OrganizationRole[]) {
    if (!allowed.includes(role)) {
      throw new AppError('You do not have permission to do that', 'FORBIDDEN');
    }
  }

  assertOwner(role: OrganizationRole) {
    this.assertOrgRole(role, ['owner']);
  }

  assertOwnerOrAdmin(role: OrganizationRole) {
    this.assertOrgRole(role, ['owner', 'admin']);
  }

  assertSuperAdmin(user: Pick<User, 'isSuperAdmin'>) {
    if (!user.isSuperAdmin) {
      throw new AppError('You do not have permission to do that', 'FORBIDDEN');
    }
  }

  assertCanUpdateSettings(role: OrganizationRole) {
    this.assertOwnerOrAdmin(role);
  }

  assertCanManageMembers(role: OrganizationRole) {
    this.assertOwnerOrAdmin(role);
  }

  assertCanInvite(role: OrganizationRole) {
    this.assertOwnerOrAdmin(role);
  }

  assertCanRemoveMember(actorRole: OrganizationRole, targetRole: OrganizationRole) {
    this.assertOwnerOrAdmin(actorRole);

    if (targetRole === 'owner') {
      throw new AppError('The organization owner cannot be removed', 'FORBIDDEN');
    }

    if (actorRole === 'admin' && targetRole === 'admin') {
      throw new AppError('Admins cannot remove other admins', 'FORBIDDEN');
    }
  }

  assertCanLeave(role: OrganizationRole) {
    if (role === 'owner') {
      throw new AppError('Transfer ownership before leaving the organization', 'BAD_REQUEST');
    }
  }

  assertCanTransferOwnership(role: OrganizationRole) {
    this.assertOwner(role);
  }

  assertCanDeleteOrganization(role: OrganizationRole) {
    this.assertOwner(role);
  }

  assertCanAccessProject(
    role: OrganizationRole,
    projectMembership: ProjectMember | null,
  ) {
    if (role === 'owner' || role === 'admin') {
      return;
    }

    if (!projectMembership) {
      throw new AppError('Project not found', 'NOT_FOUND');
    }
  }

  assertCanDeleteTask(
    role: OrganizationRole,
    task: { createdByUserId: string },
    actorUserId: string,
    projectMembership: ProjectMember | null,
  ) {
    if (role === 'owner' || role === 'admin') {
      return;
    }

    if (task.createdByUserId === actorUserId && projectMembership) {
      return;
    }

    throw new AppError('You do not have permission to do that', 'FORBIDDEN');
  }

  assertCanManageProject(
    role: OrganizationRole,
    project: Pick<Project, 'createdByUserId'>,
    actorUserId: string,
    projectMembership: ProjectMember | null,
  ) {
    if (role === 'owner' || role === 'admin') {
      return;
    }

    if (project.createdByUserId === actorUserId && projectMembership) {
      return;
    }

    throw new AppError('You do not have permission to do that', 'FORBIDDEN');
  }
}
