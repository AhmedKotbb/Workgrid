import type { OrganizationRole } from '../../generated/prisma/client';
import { AppError } from '../../lib/errors';
import { ProjectAccessService } from '../projects/project-access.service';
import { TaskRepository } from '../tasks/task.repository';
import { LabelRepository, toLabelDto } from './label.repository';

const DEFAULT_LABEL_COLOR = '#64748b';

export class LabelService {
  constructor(
    private readonly labels: LabelRepository,
    private readonly tasks: TaskRepository,
    private readonly access: ProjectAccessService,
  ) {}

  async create(
    organizationId: string,
    userId: string,
    role: OrganizationRole,
    input: { projectId: string; name: string; color?: string },
  ) {
    const { project } = await this.access.requireVisibleProject(
      organizationId,
      input.projectId,
      userId,
      role,
    );
    this.access.assertProjectWritable(project);

    const existing = await this.labels.findByProjectAndName(project.id, input.name);
    if (existing) {
      throw new AppError('A label with that name already exists in this project', 'CONFLICT');
    }

    return toLabelDto(
      await this.labels.create({
        organizationId,
        projectId: project.id,
        name: input.name,
        color: input.color ?? DEFAULT_LABEL_COLOR,
      }),
    );
  }

  async list(organizationId: string, projectId: string, userId: string, role: OrganizationRole) {
    await this.access.requireVisibleProject(organizationId, projectId, userId, role);
    const labels = await this.labels.listByProject(organizationId, projectId);
    return labels.map(toLabelDto);
  }

  async update(
    organizationId: string,
    labelId: string,
    userId: string,
    role: OrganizationRole,
    input: { name?: string; color?: string },
  ) {
    const label = await this.requireLabel(organizationId, labelId);
    const { project } = await this.access.requireVisibleProject(
      organizationId,
      label.projectId,
      userId,
      role,
    );
    this.access.assertProjectWritable(project);

    if (input.name && input.name !== label.name) {
      const existing = await this.labels.findByProjectAndName(label.projectId, input.name);
      if (existing) {
        throw new AppError('A label with that name already exists in this project', 'CONFLICT');
      }
    }

    return toLabelDto(await this.labels.update(label.id, input));
  }

  async delete(organizationId: string, labelId: string, userId: string, role: OrganizationRole) {
    const label = await this.requireLabel(organizationId, labelId);
    const { project } = await this.access.requireVisibleProject(
      organizationId,
      label.projectId,
      userId,
      role,
    );
    this.access.assertProjectWritable(project);
    await this.labels.delete(label.id);
    return { success: true as const };
  }

  async addToTask(
    organizationId: string,
    taskId: string,
    labelId: string,
    userId: string,
    role: OrganizationRole,
  ) {
    const { task, label, project } = await this.requireTaskAndLabel(
      organizationId,
      taskId,
      labelId,
      userId,
      role,
    );
    this.access.assertProjectWritable(project);

    if (task.projectId !== label.projectId) {
      throw new AppError('A label can only be applied to tasks in the same project', 'BAD_REQUEST');
    }

    const existing = await this.labels.findTaskLabel(task.id, label.id);
    if (existing) {
      throw new AppError('That label is already on this task', 'CONFLICT');
    }

    await this.labels.addTaskLabel({
      organizationId,
      taskId: task.id,
      labelId: label.id,
    });
    return { success: true as const };
  }

  async removeFromTask(
    organizationId: string,
    taskId: string,
    labelId: string,
    userId: string,
    role: OrganizationRole,
  ) {
    const { task, project } = await this.requireTaskAndLabel(
      organizationId,
      taskId,
      labelId,
      userId,
      role,
    );
    this.access.assertProjectWritable(project);

    const existing = await this.labels.findTaskLabel(task.id, labelId);
    if (!existing) {
      throw new AppError('Label not found on this task', 'NOT_FOUND');
    }

    await this.labels.removeTaskLabel(task.id, labelId);
    return { success: true as const };
  }

  async listForTask(
    organizationId: string,
    taskId: string,
    userId: string,
    role: OrganizationRole,
  ) {
    const task = await this.tasks.findByIdForOrganization(taskId, organizationId);
    if (!task) {
      throw new AppError('Task not found', 'NOT_FOUND');
    }
    await this.access.requireVisibleProject(organizationId, task.projectId, userId, role);
    const rows = await this.labels.listForTask(task.id);
    return rows.map((row) => toLabelDto(row.label));
  }

  private async requireLabel(organizationId: string, labelId: string) {
    const label = await this.labels.findByIdForOrganization(labelId, organizationId);
    if (!label) {
      throw new AppError('Label not found', 'NOT_FOUND');
    }
    return label;
  }

  private async requireTaskAndLabel(
    organizationId: string,
    taskId: string,
    labelId: string,
    userId: string,
    role: OrganizationRole,
  ) {
    const task = await this.tasks.findByIdForOrganization(taskId, organizationId);
    if (!task) {
      throw new AppError('Task not found', 'NOT_FOUND');
    }
    const label = await this.requireLabel(organizationId, labelId);
    const { project } = await this.access.requireVisibleProject(
      organizationId,
      task.projectId,
      userId,
      role,
    );
    return { task, label, project };
  }
}
