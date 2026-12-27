import { config } from 'dotenv';
import { resolve } from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

config({ path: resolve(process.cwd(), '.env') });

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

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

async function seedPlans() {
  for (const plan of plans) {
    await prisma.plan.upsert({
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

async function main() {
  await seedPlans();
  const count = await prisma.plan.count();
  console.log(`Seeded plans. Total plans: ${count}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
