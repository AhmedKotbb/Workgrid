import { z } from 'zod';
import { organizationSlugSchema } from '../organizations/organization.schemas';

const hexColor = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Color must be a hex value like #64748b');

export const createLabelSchema = organizationSlugSchema.extend({
  projectId: z.string().uuid(),
  name: z.string().trim().min(1).max(40),
  color: hexColor.optional(),
});

export const listLabelsSchema = organizationSlugSchema.extend({
  projectId: z.string().uuid(),
});

export const updateLabelSchema = organizationSlugSchema.extend({
  labelId: z.string().uuid(),
  name: z.string().trim().min(1).max(40).optional(),
  color: hexColor.optional(),
});

export const labelIdSchema = organizationSlugSchema.extend({
  labelId: z.string().uuid(),
});

export const taskLabelSchema = organizationSlugSchema.extend({
  taskId: z.string().uuid(),
  labelId: z.string().uuid(),
});
