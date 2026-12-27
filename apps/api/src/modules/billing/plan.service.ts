import type { Organization, OrganizationRole, Plan } from '../../generated/prisma/client';
import { UsageLimitService } from './usage-limit.service';
import { UsageRepository } from './usage.repository';

export class PlanService {
  constructor(
    private readonly usage: UsageRepository,
    private readonly limits: UsageLimitService,
  ) {}

  listPlans() {
    return this.usage.listActivePlans().then((plans) => plans.map((plan) => this.toPlanDto(plan)));
  }

  async getSubscription(organization: Organization & { plan: Plan }, role: OrganizationRole) {
    if (role === 'member') {
      return {
        plan: { name: organization.plan.name },
        usage: null,
      };
    }

    const [members, projects] = await Promise.all([
      this.limits.countMembers(organization.id),
      this.limits.countProjects(organization.id),
    ]);

    return {
      plan: this.toPlanDto(organization.plan),
      usage: {
        members,
        projects,
        tasksPerProject: 0,
      },
    };
  }

  private toPlanDto(plan: Plan) {
    return {
      code: plan.code,
      name: plan.name,
      memberLimit: plan.memberLimit,
      projectLimit: plan.projectLimit,
      tasksPerProjectLimit: plan.tasksPerProjectLimit,
    };
  }
}
