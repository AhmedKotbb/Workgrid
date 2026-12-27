import type {
  InvitationRole,
  InvitationStatus,
  OrganizationInvitation,
  Prisma,
  PrismaClient,
} from '../../generated/prisma/client';

const invitationWithOrganization = {
  organization: true,
} satisfies Prisma.OrganizationInvitationInclude;

export class InvitationRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findPendingByEmail(organizationId: string, email: string) {
    return this.prisma.organizationInvitation.findFirst({
      where: {
        organizationId,
        email,
        status: 'pending',
      },
    });
  }

  findByTokenHash(tokenHash: string) {
    return this.prisma.organizationInvitation.findUnique({
      where: { tokenHash },
      include: invitationWithOrganization,
    });
  }

  findById(id: string) {
    return this.prisma.organizationInvitation.findUnique({
      where: { id },
      include: invitationWithOrganization,
    });
  }

  listPendingByEmail(email: string) {
    return this.prisma.organizationInvitation.findMany({
      where: {
        email,
        status: 'pending',
        organization: { status: 'active' },
      },
      include: invitationWithOrganization,
      orderBy: { createdAt: 'desc' },
    });
  }

  listPendingByOrganization(organizationId: string) {
    return this.prisma.organizationInvitation.findMany({
      where: {
        organizationId,
        status: 'pending',
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  findByIdForOrganization(id: string, organizationId: string) {
    return this.prisma.organizationInvitation.findFirst({
      where: { id, organizationId },
      include: invitationWithOrganization,
    });
  }

  refreshToken(
    id: string,
    data: { tokenHash: string; expiresAt: Date; lastSentAt: Date; status: InvitationStatus },
  ) {
    return this.prisma.organizationInvitation.update({
      where: { id },
      data,
    });
  }

  expireOverdue(now: Date) {
    return this.prisma.organizationInvitation.updateMany({
      where: {
        status: 'pending',
        expiresAt: { lt: now },
      },
      data: { status: 'expired' },
    });
  }

  create(data: {
    organizationId: string;
    email: string;
    role: InvitationRole;
    tokenHash: string;
    invitedByUserId: string;
    expiresAt: Date;
    lastSentAt: Date;
  }) {
    return this.prisma.organizationInvitation.create({ data });
  }

  updateStatus(
    id: string,
    status: InvitationStatus,
    respondedAt: Date | null,
    tx: Prisma.TransactionClient | PrismaClient = this.prisma,
  ) {
    return tx.organizationInvitation.update({
      where: { id },
      data: { status, respondedAt },
    });
  }
}

export function toInvitationDto(invitation: OrganizationInvitation) {
  return {
    id: invitation.id,
    organizationId: invitation.organizationId,
    email: invitation.email,
    role: invitation.role,
    status: invitation.status,
    expiresAt: invitation.expiresAt,
    lastSentAt: invitation.lastSentAt,
    createdAt: invitation.createdAt,
  };
}
