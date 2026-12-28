import type { OrganizationRole } from '../../generated/prisma/client';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../lib/errors';
import { UsageLimitService } from '../billing/usage-limit.service';
import { MembershipRepository } from '../organizations/membership.repository';
import { NotificationService } from '../notifications/notification.service';
import { AuthorizationService } from '../rbac/authorization.service';
import { ProjectAccessService } from './project-access.service';
import { ProjectMemberRepository } from './project-member.repository';
import { ProjectRepository, toProjectDto } from './project.repository';

export class ProjectService {
  constructor(
    private readonly projects: ProjectRepository,
    private readonly members: ProjectMemberRepository,
    private readonly access: ProjectAccessService,
    private readonly usageLimits: UsageLimitService,
    private readonly organizationMembers: MembershipRepository,
    private readonly authorization: AuthorizationService,
    private readonly notifications: NotificationService,
  ) {}

  async create(
    organizationId: string,
    userId: string,
    input: { name: string; description?: string },
  ) {
    await this.usageLimits.assertCanCreateProject(organizationId);

    const project = await prisma.$transaction(async (tx) => {
      const created = await this.projects.create(
        {
          organizationId,
          name: input.name,
          description: input.description,
          createdByUserId: userId,
        },
        tx,
      );

      await this.members.create(
        {
          organizationId,
          projectId: created.id,
          userId,
        },
        tx,
      );

      return created;
    });

    return toProjectDto(project);
  }

  async list(organizationId: string, userId: string, role: OrganizationRole) {
    const canSeeAll = role === 'owner' || role === 'admin';
    const projects = await this.projects.listVisible(organizationId, userId, canSeeAll, false);
    return projects.map(toProjectDto);
  }

  async listArchived(organizationId: string, userId: string, role: OrganizationRole) {
    const canSeeAll = role === 'owner' || role === 'admin';
    const projects = await this.projects.listVisible(organizationId, userId, canSeeAll, true);
    return projects.map(toProjectDto);
  }

  async archive(
    organizationId: string,
    projectId: string,
    userId: string,
    role: OrganizationRole,
  ) {
    const { project } = await this.access.requireManagedProject(
      organizationId,
      projectId,
      userId,
      role,
    );
    if (project.isArchived) {
      throw new AppError('Project is already archived', 'BAD_REQUEST');
    }

    return toProjectDto(await this.projects.setArchived(project.id, true, new Date()));
  }

  async restore(
    organizationId: string,
    projectId: string,
    userId: string,
    role: OrganizationRole,
  ) {
    const { project } = await this.access.requireManagedProject(
      organizationId,
      projectId,
      userId,
      role,
    );
    if (!project.isArchived) {
      throw new AppError('Project is not archived', 'BAD_REQUEST');
    }

    return toProjectDto(await this.projects.setArchived(project.id, false, null));
  }

  async delete(
    organizationId: string,
    projectId: string,
    userId: string,
    role: OrganizationRole,
  ) {
    this.authorization.assertOwnerOrAdmin(role);
    const { project } = await this.access.requireVisibleProject(
      organizationId,
      projectId,
      userId,
      role,
    );

    if (!project.isArchived) {
      throw new AppError('Archive the project before deleting it', 'BAD_REQUEST');
    }

    await this.projects.delete(project.id);
    return { success: true as const };
  }

  async get(organizationId: string, projectId: string, userId: string, role: OrganizationRole) {
    const { project } = await this.access.requireVisibleProject(
      organizationId,
      projectId,
      userId,
      role,
    );
    return toProjectDto(project);
  }

  async update(
    organizationId: string,
    projectId: string,
    userId: string,
    role: OrganizationRole,
    input: {
      name?: string;
      description?: string | null;
      status?: 'planning' | 'active' | 'on_hold' | 'completed';
      priority?: 'low' | 'medium' | 'high' | 'urgent';
      deadline?: Date | null;
    },
  ) {
    const { project } = await this.access.requireManagedProject(
      organizationId,
      projectId,
      userId,
      role,
    );
    this.access.assertProjectWritable(project);

    const updated = await this.projects.update(project.id, input);
    return toProjectDto(updated);
  }

  async listMembers(
    organizationId: string,
    projectId: string,
    userId: string,
    role: OrganizationRole,
  ) {
    await this.access.requireVisibleProject(organizationId, projectId, userId, role);
    return this.members.listByProject(projectId);
  }

  async addMember(
    organizationId: string,
    projectId: string,
    actorUserId: string,
    role: OrganizationRole,
    targetUserId: string,
  ) {
    const { project } = await this.access.requireManagedProject(
      organizationId,
      projectId,
      actorUserId,
      role,
    );
    this.access.assertProjectWritable(project);

    const organizationMember = await this.organizationMembers.find(organizationId, targetUserId);
    if (!organizationMember) {
      throw new AppError('Only organization members can be added to a project', 'BAD_REQUEST');
    }

    const existing = await this.members.find(projectId, targetUserId);
    if (existing) {
      throw new AppError('That person is already a project member', 'CONFLICT');
    }

    const membership = await this.members.create({
      organizationId,
      projectId,
      userId: targetUserId,
    });

    await this.notifications.notify({
      recipientUserId: targetUserId,
      actorUserId,
      organizationId,
      type: 'added_to_project',
      title: 'Added to project',
      body: `You were added to ${project.name}.`,
      projectId: project.id,
    });

    return membership;
  }

  async removeMember(
    organizationId: string,
    projectId: string,
    actorUserId: string,
    role: OrganizationRole,
    targetUserId: string,
  ) {
    const { project } = await this.access.requireManagedProject(
      organizationId,
      projectId,
      actorUserId,
      role,
    );
    this.access.assertProjectWritable(project);

    const existing = await this.members.find(projectId, targetUserId);
    if (!existing) {
      throw new AppError('Project member not found', 'NOT_FOUND');
    }

    await this.members.delete(projectId, targetUserId);
    await prisma.task.updateMany({
      where: { projectId, assigneeUserId: targetUserId },
      data: { assigneeUserId: null },
    });
    return { success: true as const };
  }
}
