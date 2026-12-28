import { z } from 'zod';
import { organizationSlugSchema } from '../organizations/organization.schemas';

export const createProjectSchema = organizationSlugSchema.extend({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(2000).optional(),
});

export const projectIdSchema = organizationSlugSchema.extend({
  projectId: z.string().uuid(),
});

export const projectMemberSchema = projectIdSchema.extend({
  userId: z.string().uuid(),
});

export const updateProjectSchema = projectIdSchema.extend({
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  status: z.enum(['planning', 'active', 'on_hold', 'completed']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  deadline: z.coerce.date().nullable().optional(),
});
