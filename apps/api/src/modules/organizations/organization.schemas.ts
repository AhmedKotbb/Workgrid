import { z } from 'zod';

export const organizationSlugSchema = z.object({
  organizationSlug: z.string().min(1),
});

export const createOrganizationSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(1).optional(),
});

export const updateOrganizationSchema = organizationSlugSchema.extend({
  name: z.string().trim().min(2).max(80).optional(),
  slug: z.string().trim().min(1).optional(),
  description: z.string().trim().max(500).nullable().optional(),
});

export const updateMemberRoleSchema = organizationSlugSchema.extend({
  userId: z.string().uuid(),
  role: z.enum(['admin', 'member']),
});

export const memberActionSchema = organizationSlugSchema.extend({
  userId: z.string().uuid(),
});
