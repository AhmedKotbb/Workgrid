import { z } from 'zod';
import { organizationSlugSchema } from '../organizations/organization.schemas';

export const createInvitationSchema = organizationSlugSchema.extend({
  email: z.string().trim().email().toLowerCase(),
  role: z.enum(['admin', 'member']),
});

export const invitationTokenSchema = z.object({
  token: z.string().min(1),
});

export const invitationIdSchema = organizationSlugSchema.extend({
  invitationId: z.string().uuid(),
});

export const invitationActionSchema = z
  .object({
    token: z.string().min(1).optional(),
    invitationId: z.string().uuid().optional(),
  })
  .refine((value) => Boolean(value.token || value.invitationId), {
    message: 'Invitation token or id is required',
  });
