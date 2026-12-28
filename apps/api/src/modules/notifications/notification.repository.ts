import type { Notification, NotificationType, Prisma, PrismaClient } from '../../generated/prisma/client';

const notificationInclude = {
  organization: { select: { slug: true, name: true, status: true } },
} satisfies Prisma.NotificationInclude;

export type NotificationRecord = Prisma.NotificationGetPayload<{ include: typeof notificationInclude }>;

export class NotificationRepository {
  constructor(private readonly prisma: PrismaClient) {}

  create(data: {
    recipientUserId: string;
    organizationId?: string;
    type: NotificationType;
    title: string;
    body: string;
    projectId?: string;
    taskId?: string;
    invitationId?: string;
  }) {
    return this.prisma.notification.create({ data });
  }

  listForRecipient(recipientUserId: string, organizationId: string | undefined, skip: number, take: number) {
    return this.prisma.notification.findMany({
      where: {
        recipientUserId,
        ...(organizationId
          ? { OR: [{ organizationId }, { organizationId: null }] }
          : {}),
      },
      include: notificationInclude,
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
  }

  countForRecipient(recipientUserId: string, organizationId?: string) {
    return this.prisma.notification.count({
      where: {
        recipientUserId,
        ...(organizationId
          ? { OR: [{ organizationId }, { organizationId: null }] }
          : {}),
      },
    });
  }

  countUnread(recipientUserId: string) {
    return this.prisma.notification.count({
      where: { recipientUserId, isRead: false },
    });
  }

  findByIdForRecipient(id: string, recipientUserId: string) {
    return this.prisma.notification.findFirst({
      where: { id, recipientUserId },
    });
  }

  markRead(id: string) {
    return this.prisma.notification.update({
      where: { id },
      data: { isRead: true, readAt: new Date() },
    });
  }

  markAllRead(recipientUserId: string) {
    return this.prisma.notification.updateMany({
      where: { recipientUserId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
  }
}

export function toNotificationDto(notification: NotificationRecord | Notification) {
  const organization =
    'organization' in notification ? notification.organization : null;

  return {
    id: notification.id,
    recipientUserId: notification.recipientUserId,
    organizationId: notification.organizationId,
    organizationSlug: organization?.slug ?? null,
    type: notification.type,
    title: notification.title,
    body: notification.body,
    projectId: notification.projectId,
    taskId: notification.taskId,
    invitationId: notification.invitationId,
    isRead: notification.isRead,
    readAt: notification.readAt,
    createdAt: notification.createdAt,
  };
}
