import type { PrismaClient } from '../../generated/prisma/client';
import { PasswordService } from '../../lib/password.service';

const plans = [
  {
    code: 'free',
    name: 'Free',
    memberLimit: 5,
    projectLimit: 3,
    tasksPerProjectLimit: 100,
    isActive: true,
  },
  {
    code: 'pro',
    name: 'Pro',
    memberLimit: null,
    projectLimit: null,
    tasksPerProjectLimit: null,
    isActive: true,
  },
];

export class SeedService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly passwords: PasswordService,
  ) {}

  async seedPlans() {
    for (const plan of plans) {
      await this.prisma.plan.upsert({
        where: { code: plan.code },
        update: {
          name: plan.name,
          memberLimit: plan.memberLimit,
          projectLimit: plan.projectLimit,
          tasksPerProjectLimit: plan.tasksPerProjectLimit,
          isActive: plan.isActive,
        },
        create: plan,
      });
    }
  }

  async seedSuperAdmin(email: string | undefined, password: string | undefined) {
    if (!email || !password) {
      throw new Error(
        'SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD are required to seed Super Admin',
      );
    }

    if (password.length < 8) {
      throw new Error('SUPER_ADMIN_PASSWORD must be at least 8 characters');
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (!existing) {
      return this.prisma.user.create({
        data: {
          name: 'Super Admin',
          email: normalizedEmail,
          passwordHash: await this.passwords.hash(password),
          isSuperAdmin: true,
          emailVerifiedAt: new Date(),
        },
      });
    }

    return this.prisma.user.update({
      where: { id: existing.id },
      data: {
        isSuperAdmin: true,
        emailVerifiedAt: existing.emailVerifiedAt ?? new Date(),
      },
    });
  }
}
