import { z } from 'zod';
import { organizationSlugSchema } from '../organizations/organization.schemas';

export const createTaskSchema = organizationSlugSchema.extend({
  projectId: z.string().uuid(),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5000).optional(),
  parentTaskId: z.string().uuid().optional(),
});

export const taskIdSchema = organizationSlugSchema.extend({
  taskId: z.string().uuid(),
});

export const listTasksSchema = organizationSlugSchema.extend({
  projectId: z.string().uuid(),
});

export const updateTaskSchema = taskIdSchema.extend({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().max(5000).nullable().optional(),
  status: z.enum(['todo', 'in_progress', 'in_review', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  dueDate: z.coerce.date().nullable().optional(),
});

export const assignTaskSchema = taskIdSchema.extend({
  assigneeUserId: z.string().uuid().nullable(),
});
