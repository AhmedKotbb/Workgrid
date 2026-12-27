import { AppError } from '../../lib/errors';
import { UsageRepository } from './usage.repository';

export class UsageLimitService {
  constructor(private readonly usage: UsageRepository) {}

  countMembers(organizationId: string) {
    return this.usage.countMembers(organizationId);
  }

  countProjects(organizationId: string) {
    return this.usage.countProjects(organizationId);
  }

  countTasksForProject(organizationId: string, projectId: string) {
    return this.usage.countTasksForProject(organizationId, projectId);
  }

  async assertCanAddMember(organizationId: string) {
    const organization = await this.usage.findOrganizationPlan(organizationId);
    if (!organization) {
      throw new AppError('Organization not found', 'NOT_FOUND');
    }

    const limit = organization.plan.memberLimit;
    if (limit === null) {
      return;
    }

    const members = await this.countMembers(organizationId);
    if (members >= limit) {
      throw new AppError(
        `This organization has reached its Free plan limit of ${limit} members`,
        'PRECONDITION_FAILED',
      );
    }
  }

  async assertCanCreateProject(organizationId: string) {
    const organization = await this.usage.findOrganizationPlan(organizationId);
    if (!organization) {
      throw new AppError('Organization not found', 'NOT_FOUND');
    }

    const limit = organization.plan.projectLimit;
    if (limit === null) {
      return;
    }

    const projects = await this.countProjects(organizationId);
    if (projects >= limit) {
      throw new AppError(
        `This organization has reached its Free plan limit of ${limit} projects`,
        'PRECONDITION_FAILED',
      );
    }
  }

  async assertCanCreateTask(organizationId: string, projectId: string) {
    const organization = await this.usage.findOrganizationPlan(organizationId);
    if (!organization) {
      throw new AppError('Organization not found', 'NOT_FOUND');
    }

    const limit = organization.plan.tasksPerProjectLimit;
    if (limit === null) {
      return;
    }

    const tasks = await this.countTasksForProject(organizationId, projectId);
    if (tasks >= limit) {
      throw new AppError(
        `This project has reached its Free plan limit of ${limit} tasks`,
        'PRECONDITION_FAILED',
      );
    }
  }
}
