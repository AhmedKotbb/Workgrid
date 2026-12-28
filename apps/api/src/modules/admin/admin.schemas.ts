import { z } from 'zod';

export const adminOrganizationIdSchema = z.object({
  organizationId: z.string().uuid(),
});

export const adminUserIdSchema = z.object({
  userId: z.string().uuid(),
});
