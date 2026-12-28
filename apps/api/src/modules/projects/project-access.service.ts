import type { OrganizationRole, Project } from '../../generated/prisma/client';
import { AppError } from '../../lib/errors';
import { AuthorizationService } from '../rbac/authorization.service';
import { ProjectMemberRepository } from './project-member.repository';
import { ProjectRepository } from './project.repository';

export class ProjectAccessService {
  constructor(
    private readonly projects: ProjectRepository,
    private readonly members: ProjectMemberRepository,
    private readonly authorization: AuthorizationService,
  ) {}

  async requireVisibleProject(
    organizationId: string,
    projectId: string,
    userId: string,
    role: OrganizationRole,
  ) {
    const project = await this.projects.findByIdForOrganization(projectId, organizationId);
    if (!project) {
      throw new AppError('Project not found', 'NOT_FOUND');
    }

    const membership = await this.members.find(project.id, userId);
    this.authorization.assertCanAccessProject(role, membership);
    return { project, membership };
  }

  async requireManagedProject(
    organizationId: string,
    projectId: string,
    userId: string,
    role: OrganizationRole,
  ) {
    const access = await this.requireVisibleProject(organizationId, projectId, userId, role);
    this.authorization.assertCanManageProject(role, access.project, userId, access.membership);
    return access;
  }

  assertProjectWritable(project: Pick<Project, 'isArchived'>) {
    if (project.isArchived) {
      throw new AppError('Archived projects are read-only', 'BAD_REQUEST');
    }
  }
}
