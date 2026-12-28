import type { OrganizationRole } from '../../generated/prisma/client';
import { MembershipRepository } from '../organizations/membership.repository';
import { AuthorizationService } from '../rbac/authorization.service';
import { ProjectRepository, toProjectDto } from '../projects/project.repository';
import { TaskRepository, toTaskDto } from '../tasks/task.repository';

const projectStatuses = ['planning', 'active', 'on_hold', 'completed'] as const;
const taskStatuses = ['todo', 'in_progress', 'in_review', 'done'] as const;

export class DashboardService {
  constructor(
    private readonly tasks: TaskRepository,
    private readonly projects: ProjectRepository,
    private readonly memberships: MembershipRepository,
    private readonly authorization: AuthorizationService,
  ) {}

  async personal(organizationId: string, userId: string, role: OrganizationRole) {
    const canSeeAll = role === 'owner' || role === 'admin';
    const [assigned, projects] = await Promise.all([
      this.tasks.listAssignedOpen(organizationId, userId),
      this.projects.listVisible(organizationId, userId, canSeeAll, false),
    ]);

    const today = startOfUtcDay(new Date());
    const upcomingEnd = addUtcDays(today, 8);

    const assignedOpenTasks = assigned.map(toDashboardTaskDto);
    const overdueTasks = assignedOpenTasks.filter(
      (task) => task.dueDate && task.dueDate < today,
    );
    const upcomingTasks = assignedOpenTasks.filter(
      (task) => task.dueDate && task.dueDate >= today && task.dueDate < upcomingEnd,
    );

    return {
      assignedOpenTasks,
      overdueTasks,
      upcomingTasks,
      projects: projects.map(toProjectDto),
    };
  }

  async organization(organizationId: string, role: OrganizationRole) {
    this.authorization.assertOwnerOrAdmin(role);

    const [projectGroups, taskGroups, memberCount] = await Promise.all([
      this.projects.countByStatus(organizationId),
      this.tasks.countByStatus(organizationId),
      this.memberships.countByOrganization(organizationId),
    ]);

    const projectCounts = Object.fromEntries(projectStatuses.map((status) => [status, 0])) as Record<
      (typeof projectStatuses)[number],
      number
    >;
    const taskCounts = Object.fromEntries(taskStatuses.map((status) => [status, 0])) as Record<
      (typeof taskStatuses)[number],
      number
    >;

    for (const group of projectGroups) {
      projectCounts[group.status] = group._count._all;
    }
    for (const group of taskGroups) {
      taskCounts[group.status] = group._count._all;
    }

    return { projectCounts, taskCounts, memberCount };
  }
}

function toDashboardTaskDto(
  task: Awaited<ReturnType<TaskRepository['listAssignedOpen']>>[number],
) {
  return {
    ...toTaskDto(task),
    projectName: task.project.name,
  };
}

function startOfUtcDay(value: Date) {
  return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));
}

function addUtcDays(value: Date, days: number) {
  return new Date(value.getTime() + days * 24 * 60 * 60 * 1000);
}
