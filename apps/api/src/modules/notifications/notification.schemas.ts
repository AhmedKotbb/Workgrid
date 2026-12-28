import { z } from 'zod';

export const listNotificationsSchema = z.object({
  organizationSlug: z.string().trim().min(1).optional(),
  page: z.number().int().min(1).optional(),
  pageSize: z.number().int().min(1).max(50).optional(),
});

export const notificationIdSchema = z.object({
  notificationId: z.string().uuid(),
});
