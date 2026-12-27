import { PrismaPg } from '@prisma/adapter-pg';
import { loadEnv } from '../config/env';
import { PrismaClient } from '../generated/prisma/client';

const env = loadEnv();
const adapter = new PrismaPg({
  connectionString: env.DATABASE_URL,
});

export const prisma = new PrismaClient({ adapter });
