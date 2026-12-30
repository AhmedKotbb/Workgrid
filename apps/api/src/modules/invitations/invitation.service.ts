import type {
  Organization,
  OrganizationInvitation,
  OrganizationRole,
  User,
} from '../../generated/prisma/client';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../lib/errors';
import { TokenService } from '../../lib/token.service';
import { MailService } from '../mail/mail.service';
import { MembershipRepository } from '../organizations/membership.repository';
import { AuthorizationService } from '../rbac/authorization.service';
import { UserRepository } from '../users/user.repository';
import { UsageLimitService } from '../billing/usage-limit.service';
import { NotificationService } from '../notifications/notification.service';
import { InvitationRepository, toInvitationDto } from './invitation.repository';

const INVITATION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

type InvitationWithOrganization = OrganizationInvitation & { organization: Organization };

export class InvitationService {
  constructor(
    private readonly invitations: InvitationRepository,
    private readonly memberships: MembershipRepository,
    private readonly users: UserRepository,
    private readonly tokens: TokenService,
    private readonly mail: MailService,
    private readonly authorization: AuthorizationService,
    private readonly usageLimits: UsageLimitService,
    private readonly notifications: NotificationService,
  ) {}

  async create(
    organization: Organization,
    actorRole: OrganizationRole,
    actorUserId: string,
    input: { email: string; role: 'admin' | 'member' },
  ) {
    this.authorization.assertCanInvite(actorRole);

    const email = input.email.trim().toLowerCase();
    const existingUser = await this.users.findByEmail(email);
    if (existingUser) {
      const membership = await this.memberships.find(organization.id, existingUser.id);
      if (membership) {
        throw new AppError('That person is already a member of this organization', 'CONFLICT');
      }
    }

    const pending = await this.invitations.findPendingByEmail(organization.id, email);
    if (pending) {
      throw new AppError('A pending invitation already exists for that email', 'CONFLICT');
    }

    const token = this.tokens.createToken();
    const now = new Date();
    const invitation = await this.invitations.create({
      organizationId: organization.id,
      email,
      role: input.role,
      tokenHash: this.tokens.hashToken(token),
      invitedByUserId: actorUserId,
      expiresAt: new Date(now.getTime() + INVITATION_DURATION_MS),
      lastSentAt: now,
    });

    await this.mail.sendInvitationEmail(email, token, organization.name, input.role);
    await this.notifications.notifyInvitation({
      email,
      actorUserId,
      organizationId: organization.id,
      invitationId: invitation.id,
      organizationName: organization.name,
    });

    return toInvitationDto(invitation);
  }

  async getByToken(token: string) {
    const invitation = await this.invitations.findByTokenHash(this.tokens.hashToken(token));
    if (!invitation) {
      throw new AppError('Invitation not found', 'NOT_FOUND');
    }

    return this.toPublicInvitation(invitation);
  }

  listMine(email: string) {
    return this.invitations
      .listPendingByEmail(email.toLowerCase())
      .then((invitations) => invitations.map((invitation) => this.toPublicInvitation(invitation)));
  }

  async accept(user: User, input: { token?: string; invitationId?: string }) {
    this.assertVerified(user);
    const invitation = await this.loadInvitation(input);
    this.assertEmailMatch(user.email, invitation.email);
    this.assertAcceptable(invitation);

    const existing = await this.memberships.find(invitation.organizationId, user.id);
    if (existing) {
      throw new AppError('You are already a member of this organization', 'CONFLICT');
    }

    await this.usageLimits.assertCanAddMember(invitation.organizationId);

    await prisma.$transaction(async (tx) => {
      await tx.organizationMember.create({
        data: {
          organizationId: invitation.organizationId,
          userId: user.id,
          role: invitation.role,
        },
      });
      await this.invitations.updateStatus(invitation.id, 'accepted', new Date(), tx);
    });

    return {
      organizationSlug: invitation.organization.slug,
      role: invitation.role,
    };
  }

  async list(organizationId: string, actorRole: OrganizationRole) {
    this.authorization.assertCanInvite(actorRole);
    const invitations = await this.invitations.listPendingByOrganization(organizationId);
    return invitations.map((invitation) => toInvitationDto(invitation));
  }

  async resend(
    organization: Organization,
    actorRole: OrganizationRole,
    invitationId: string,
    actorUserId: string,
  ) {
    this.authorization.assertCanInvite(actorRole);
    const invitation = await this.invitations.findByIdForOrganization(
      invitationId,
      organization.id,
    );
    if (!invitation) {
      throw new AppError('Invitation not found', 'NOT_FOUND');
    }

    if (invitation.status !== 'pending' && invitation.status !== 'expired') {
      throw new AppError('Only pending or expired invitations can be resent', 'BAD_REQUEST');
    }

    const token = this.tokens.createToken();
    const now = new Date();
    const updated = await this.invitations.refreshToken(invitation.id, {
      tokenHash: this.tokens.hashToken(token),
      expiresAt: new Date(now.getTime() + INVITATION_DURATION_MS),
      lastSentAt: now,
      status: 'pending',
    });

    await this.mail.sendInvitationEmail(
      invitation.email,
      token,
      organization.name,
      invitation.role,
    );
    await this.notifications.notifyInvitation({
      email: invitation.email,
      actorUserId,
      organizationId: organization.id,
      invitationId: invitation.id,
      organizationName: organization.name,
    });
    return toInvitationDto(updated);
  }

  async revoke(organizationId: string, actorRole: OrganizationRole, invitationId: string) {
    this.authorization.assertCanInvite(actorRole);
    const invitation = await this.invitations.findByIdForOrganization(invitationId, organizationId);
    if (!invitation) {
      throw new AppError('Invitation not found', 'NOT_FOUND');
    }

    if (invitation.status !== 'pending') {
      throw new AppError('Only pending invitations can be revoked', 'BAD_REQUEST');
    }

    const updated = await this.invitations.updateStatus(invitation.id, 'revoked', new Date());
    return toInvitationDto(updated);
  }

  expireOverdue(now = new Date()) {
    return this.invitations.expireOverdue(now);
  }

  async reject(user: User, input: { token?: string; invitationId?: string }) {
    this.assertVerified(user);
    const invitation = await this.loadInvitation(input);
    this.assertEmailMatch(user.email, invitation.email);
    this.assertAcceptable(invitation);

    await this.invitations.updateStatus(invitation.id, 'rejected', new Date());
    return { success: true as const };
  }

  private async loadInvitation(input: { token?: string; invitationId?: string }) {
    const invitation = input.token
      ? await this.invitations.findByTokenHash(this.tokens.hashToken(input.token))
      : input.invitationId
        ? await this.invitations.findById(input.invitationId)
        : null;

    if (!invitation) {
      throw new AppError('Invitation not found', 'NOT_FOUND');
    }

    return invitation;
  }

  private assertVerified(user: User) {
    if (!user.emailVerifiedAt) {
      throw new AppError('Verify your email before continuing', 'FORBIDDEN');
    }
  }

  private assertEmailMatch(userEmail: string, invitationEmail: string) {
    if (userEmail.toLowerCase() !== invitationEmail.toLowerCase()) {
      throw new AppError('This invitation was sent to a different email address', 'FORBIDDEN');
    }
  }

  private assertAcceptable(invitation: InvitationWithOrganization) {
    if (invitation.organization.status !== 'active') {
      throw new AppError('Invitation not found', 'NOT_FOUND');
    }

    if (invitation.status !== 'pending' || invitation.expiresAt.getTime() <= Date.now()) {
      throw new AppError('This invitation is no longer valid', 'BAD_REQUEST');
    }
  }

  private toPublicInvitation(invitation: InvitationWithOrganization) {
    return {
      ...toInvitationDto(invitation),
      organizationName: invitation.organization.name,
      organizationSlug: invitation.organization.slug,
    };
  }
}
