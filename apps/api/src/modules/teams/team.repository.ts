import type { PrismaClient, Team } from '../../generated/prisma/client';

export class TeamRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findByIdForOrganization(id: string, organizationId: string) {
    return this.prisma.team.findFirst({
      where: { id, organizationId },
    });
  }

  findByOrganizationAndName(organizationId: string, name: string) {
    return this.prisma.team.findUnique({
      where: { organizationId_name: { organizationId, name } },
    });
  }

  listByOrganization(organizationId: string) {
    return this.prisma.team.findMany({
      where: { organizationId },
      orderBy: { name: 'asc' },
    });
  }

  listByMember(organizationId: string, userId: string) {
    return this.prisma.team.findMany({
      where: {
        organizationId,
        members: { some: { userId } },
      },
      orderBy: { name: 'asc' },
    });
  }

  create(data: { organizationId: string; name: string; description?: string }) {
    return this.prisma.team.create({ data });
  }

  update(id: string, data: { name?: string; description?: string | null }) {
    return this.prisma.team.update({
      where: { id },
      data,
    });
  }

  delete(id: string) {
    return this.prisma.team.delete({ where: { id } });
  }

  findMember(teamId: string, userId: string) {
    return this.prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId, userId } },
    });
  }

  listMembers(teamId: string) {
    return this.prisma.teamMember.findMany({
      where: { teamId },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  addMember(data: { organizationId: string; teamId: string; userId: string }) {
    return this.prisma.teamMember.create({ data });
  }

  removeMember(teamId: string, userId: string) {
    return this.prisma.teamMember.delete({
      where: { teamId_userId: { teamId, userId } },
    });
  }

  deleteMembersByOrganizationUser(organizationId: string, userId: string) {
    return this.prisma.teamMember.deleteMany({
      where: { organizationId, userId },
    });
  }
}

export function toTeamDto(team: Team) {
  return {
    id: team.id,
    organizationId: team.organizationId,
    name: team.name,
    description: team.description,
    createdAt: team.createdAt,
    updatedAt: team.updatedAt,
  };
}
