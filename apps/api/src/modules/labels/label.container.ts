import { prisma } from '../../lib/prisma';
import { projectAccessService } from '../projects/project.container';
import { taskRepository } from '../tasks/task.container';
import { LabelRepository } from './label.repository';
import { LabelService } from './label.service';

const labels = new LabelRepository(prisma);

export const labelService = new LabelService(labels, taskRepository, projectAccessService);
