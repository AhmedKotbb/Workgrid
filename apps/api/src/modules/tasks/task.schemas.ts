import { z } from 'zod';
import { organizationSlugSchema } from '../organizations/organization.schemas';

export const taskStatusSchema = z.enum(['todo', 'in_progress', 'in_review', 'done']);
export const taskPrioritySchema = z.enum(['low', 'medium', 'high', 'urgent']);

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
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  assigneeUserId: z.string().uuid().optional(),
  unassigned: z.boolean().optional(),
  labelId: z.string().uuid().optional(),
  dueDateFrom: z.coerce.date().optional(),
  dueDateTo: z.coerce.date().optional(),
  sortBy: z.enum(['dueDate', 'priority', 'createdAt', 'title']).optional(),
  sortDir: z.enum(['asc', 'desc']).optional(),
});

export const updateTaskSchema = taskIdSchema.extend({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().max(5000).nullable().optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  dueDate: z.coerce.date().nullable().optional(),
});

export const assignTaskSchema = taskIdSchema.extend({
  assigneeUserId: z.string().uuid().nullable(),
});

export const updateTaskStatusSchema = taskIdSchema.extend({
  status: taskStatusSchema,
});
