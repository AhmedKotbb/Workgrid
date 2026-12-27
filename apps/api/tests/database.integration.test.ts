import { PrismaPg } from '@prisma/adapter-pg';
import { afterAll, describe, expect, it } from 'vitest';
import { PrismaClient } from '../src/generated/prisma/client';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

describe('test database', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('uses a database separate from development data', async () => {
    expect(process.env.DATABASE_URL).toContain('workgrid_test');

    const result = await prisma.$queryRaw<Array<{ current_database: string }>>`
      SELECT current_database()
    `;

    expect(result[0]?.current_database).toBe('workgrid_test');
  });
});
