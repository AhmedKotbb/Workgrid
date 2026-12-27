import { prisma } from '../../lib/prisma';
import { PlanService } from './plan.service';
import { UsageLimitService } from './usage-limit.service';
import { UsageRepository } from './usage.repository';

const usage = new UsageRepository(prisma);

export const usageLimitService = new UsageLimitService(usage);
export const planService = new PlanService(usage, usageLimitService);
