import { z } from 'zod';
import { organizationSlugSchema } from '../organizations/organization.schemas';

export const listCommentsSchema = organizationSlugSchema.extend({
  taskId: z.string().uuid(),
});

export const createCommentSchema = listCommentsSchema.extend({
  body: z.string().trim().min(1).max(4000),
});

export const commentIdSchema = organizationSlugSchema.extend({
  commentId: z.string().uuid(),
});

export const updateCommentSchema = commentIdSchema.extend({
  body: z.string().trim().min(1).max(4000),
});
