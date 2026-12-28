import type { NotificationType } from '../../generated/prisma/client';
import { AppError } from '../../lib/errors';
import { MembershipRepository } from '../organizations/membership.repository';
import { OrganizationRepository } from '../organizations/organization.repository';
import { UserRepository } from '../users/user.repository';
import { NotificationRepository, toNotificationDto } from './notification.repository';

export class NotificationService {
  constructor(
    private readonly notifications: NotificationRepository,
    private readonly users: UserRepository,
    private readonly organizations: OrganizationRepository,
    private readonly memberships: MembershipRepository,
  ) {}

  async notify(input: {
    recipientUserId: string;
    actorUserId: string;
    organizationId?: string;
    type: NotificationType;
    title: string;
    body: string;
    projectId?: string;
    taskId?: string;
    invitationId?: string;
  }) {
    if (input.recipientUserId === input.actorUserId) {
      return null;
    }

    if (input.organizationId) {
      const organization = await this.organizations.findById(input.organizationId);
      if (!organization || organization.status !== 'active') {
        return null;
      }
    }

    return this.notifications.create({
      recipientUserId: input.recipientUserId,
      organizationId: input.organizationId,
      type: input.type,
      title: input.title,
      body: input.body,
      projectId: input.projectId,
      taskId: input.taskId,
      invitationId: input.invitationId,
    });
  }

  async notifyInvitation(input: {
    email: string;
    actorUserId: string;
    organizationId: string;
    invitationId: string;
    organizationName: string;
  }) {
    const user = await this.users.findByEmail(input.email.toLowerCase());
    if (!user) {
      return null;
    }

    return this.notify({
      recipientUserId: user.id,
      actorUserId: input.actorUserId,
      organizationId: input.organizationId,
      type: 'invitation_received',
      title: 'Organization invitation',
      body: `You were invited to join ${input.organizationName}.`,
      invitationId: input.invitationId,
    });
  }

  async list(
    userId: string,
    input: { organizationSlug?: string; page?: number; pageSize?: number },
  ) {
    const page = input.page ?? 1;
    const pageSize = input.pageSize ?? 20;
    const organizationId = await this.resolveOptionalOrganization(userId, input.organizationSlug);
    const [items, total] = await Promise.all([
      this.notifications.listForRecipient(userId, organizationId, (page - 1) * pageSize, pageSize),
      this.notifications.countForRecipient(userId, organizationId),
    ]);

    return {
      items: items
        .filter((item) => !item.organization || item.organization.status === 'active')
        .map(toNotificationDto),
      page,
      pageSize,
      total,
    };
  }

  unreadCount(userId: string) {
    return this.notifications.countUnread(userId).then((count) => ({ count }));
  }

  async markRead(userId: string, notificationId: string) {
    const notification = await this.notifications.findByIdForRecipient(notificationId, userId);
    if (!notification) {
      throw new AppError('Notification not found', 'NOT_FOUND');
    }

    return toNotificationDto(await this.notifications.markRead(notification.id));
  }

  async markAllRead(userId: string) {
    await this.notifications.markAllRead(userId);
    return { success: true as const };
  }

  private async resolveOptionalOrganization(userId: string, organizationSlug?: string) {
    if (!organizationSlug) {
      return undefined;
    }

    const organization = await this.organizations.findBySlug(organizationSlug);
    if (!organization || organization.status !== 'active') {
      throw new AppError('Organization not found', 'NOT_FOUND');
    }

    const membership = await this.memberships.find(organization.id, userId);
    if (!membership) {
      throw new AppError('Organization not found', 'NOT_FOUND');
    }

    return organization.id;
  }
}
