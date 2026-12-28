import { z } from 'zod';
import { organizationSlugSchema } from '../organizations/organization.schemas';

export const createTeamSchema = organizationSlugSchema.extend({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).optional(),
});

export const teamIdSchema = organizationSlugSchema.extend({
  teamId: z.string().uuid(),
});

export const updateTeamSchema = teamIdSchema.extend({
  name: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().max(500).nullable().optional(),
});

export const teamMemberSchema = teamIdSchema.extend({
  userId: z.string().uuid(),
});

export const projectTeamSchema = organizationSlugSchema.extend({
  projectId: z.string().uuid(),
  teamId: z.string().uuid(),
});

export const listProjectTeamsSchema = organizationSlugSchema.extend({
  projectId: z.string().uuid(),
});
