import type { OrganizationRole } from '../../generated/prisma/client';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../lib/errors';
import { MembershipRepository } from '../organizations/membership.repository';
import { ProjectAccessService } from '../projects/project-access.service';
import { ProjectMemberRepository } from '../projects/project-member.repository';
import { NotificationService } from '../notifications/notification.service';
import { AuthorizationService } from '../rbac/authorization.service';
import { ProjectTeamRepository } from './project-team.repository';
import { TeamRepository, toTeamDto } from './team.repository';

export class TeamService {
  constructor(
    private readonly teams: TeamRepository,
    private readonly projectTeams: ProjectTeamRepository,
    private readonly projectMembers: ProjectMemberRepository,
    private readonly organizationMembers: MembershipRepository,
    private readonly access: ProjectAccessService,
    private readonly authorization: AuthorizationService,
    private readonly notifications: NotificationService,
  ) {}

  async create(
    organizationId: string,
    role: OrganizationRole,
    input: { name: string; description?: string },
  ) {
    this.authorization.assertOwnerOrAdmin(role);

    const existing = await this.teams.findByOrganizationAndName(organizationId, input.name);
    if (existing) {
      throw new AppError('A team with that name already exists in this organization', 'CONFLICT');
    }

    return toTeamDto(
      await this.teams.create({
        organizationId,
        name: input.name,
        description: input.description,
      }),
    );
  }

  async list(organizationId: string, userId: string, role: OrganizationRole) {
    const teams =
      role === 'owner' || role === 'admin'
        ? await this.teams.listByOrganization(organizationId)
        : await this.teams.listByMember(organizationId, userId);
    return teams.map(toTeamDto);
  }

  async get(organizationId: string, teamId: string, userId: string, role: OrganizationRole) {
    const team = await this.requireVisibleTeam(organizationId, teamId, userId, role);
    const members = await this.teams.listMembers(team.id);
    return {
      ...toTeamDto(team),
      members,
    };
  }

  async update(
    organizationId: string,
    teamId: string,
    role: OrganizationRole,
    input: { name?: string; description?: string | null },
  ) {
    this.authorization.assertOwnerOrAdmin(role);
    const team = await this.requireTeam(organizationId, teamId);

    if (input.name && input.name !== team.name) {
      const existing = await this.teams.findByOrganizationAndName(organizationId, input.name);
      if (existing) {
        throw new AppError('A team with that name already exists in this organization', 'CONFLICT');
      }
    }

    return toTeamDto(await this.teams.update(team.id, input));
  }

  async delete(organizationId: string, teamId: string, role: OrganizationRole) {
    this.authorization.assertOwnerOrAdmin(role);
    const team = await this.requireTeam(organizationId, teamId);
    await this.teams.delete(team.id);
    return { success: true as const };
  }

  async addMember(
    organizationId: string,
    teamId: string,
    role: OrganizationRole,
    targetUserId: string,
  ) {
    this.authorization.assertOwnerOrAdmin(role);
    const team = await this.requireTeam(organizationId, teamId);

    const organizationMember = await this.organizationMembers.find(organizationId, targetUserId);
    if (!organizationMember) {
      throw new AppError('Only organization members can be added to a team', 'BAD_REQUEST');
    }

    const existing = await this.teams.findMember(team.id, targetUserId);
    if (existing) {
      throw new AppError('That person is already a team member', 'CONFLICT');
    }

    return this.teams.addMember({
      organizationId,
      teamId: team.id,
      userId: targetUserId,
    });
  }

  async removeMember(
    organizationId: string,
    teamId: string,
    role: OrganizationRole,
    targetUserId: string,
  ) {
    this.authorization.assertOwnerOrAdmin(role);
    const team = await this.requireTeam(organizationId, teamId);
    const existing = await this.teams.findMember(team.id, targetUserId);
    if (!existing) {
      throw new AppError('Team member not found', 'NOT_FOUND');
    }

    await this.teams.removeMember(team.id, targetUserId);
    return { success: true as const };
  }

  async assignToProject(
    organizationId: string,
    projectId: string,
    teamId: string,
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
    this.access.assertProjectWritable(project);

    const team = await this.requireTeam(organizationId, teamId);
    const members = await this.teams.listMembers(team.id);

    const addedUserIds: string[] = [];

    await prisma.$transaction(async (tx) => {
      const existing = await tx.projectTeam.findUnique({
        where: { projectId_teamId: { projectId: project.id, teamId: team.id } },
      });
      if (!existing) {
        await this.projectTeams.create(
          {
            organizationId,
            projectId: project.id,
            teamId: team.id,
          },
          tx,
        );
      }

      for (const member of members) {
        const projectMember = await tx.projectMember.findUnique({
          where: { projectId_userId: { projectId: project.id, userId: member.userId } },
        });
        if (!projectMember) {
          await this.projectMembers.create(
            {
              organizationId,
              projectId: project.id,
              userId: member.userId,
            },
            tx,
          );
          addedUserIds.push(member.userId);
        }
      }
    });

    for (const addedUserId of addedUserIds) {
      await this.notifications.notify({
        recipientUserId: addedUserId,
        actorUserId: userId,
        organizationId,
        type: 'added_to_project',
        title: 'Added to project',
        body: `You were added to ${project.name}.`,
        projectId: project.id,
      });
    }

    return { success: true as const };
  }

  async unassignFromProject(
    organizationId: string,
    projectId: string,
    teamId: string,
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
    this.access.assertProjectWritable(project);
    await this.requireTeam(organizationId, teamId);

    const existing = await this.projectTeams.find(project.id, teamId);
    if (!existing) {
      throw new AppError('Team is not assigned to this project', 'NOT_FOUND');
    }

    await this.projectTeams.delete(project.id, teamId);
    return { success: true as const };
  }

  async listForProject(
    organizationId: string,
    projectId: string,
    userId: string,
    role: OrganizationRole,
  ) {
    await this.access.requireVisibleProject(organizationId, projectId, userId, role);
    const assignments = await this.projectTeams.listByProject(organizationId, projectId);
    return assignments.map((assignment) => toTeamDto(assignment.team));
  }

  private async requireTeam(organizationId: string, teamId: string) {
    const team = await this.teams.findByIdForOrganization(teamId, organizationId);
    if (!team) {
      throw new AppError('Team not found', 'NOT_FOUND');
    }
    return team;
  }

  private async requireVisibleTeam(
    organizationId: string,
    teamId: string,
    userId: string,
    role: OrganizationRole,
  ) {
    const team = await this.requireTeam(organizationId, teamId);
    if (role === 'owner' || role === 'admin') {
      return team;
    }

    const membership = await this.teams.findMember(team.id, userId);
    if (!membership) {
      throw new AppError('Team not found', 'NOT_FOUND');
    }
    return team;
  }
}
