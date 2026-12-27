import type { Express } from 'express';
import request from 'supertest';
import { prisma } from '../src/lib/prisma';

export async function registerVerifiedUser(
  app: Express,
  input: { name: string; email: string; password?: string },
) {
  const agent = request.agent(app);
  const response = await agent.post('/trpc/auth.register').send({
    name: input.name,
    email: input.email,
    password: input.password ?? 'password123',
  });

  await prisma.user.update({
    where: { id: response.body.result.data.id },
    data: { emailVerifiedAt: new Date() },
  });

  return {
    agent,
    user: response.body.result.data as { id: string; email: string; name: string },
  };
}

export async function createOrganization(
  agent: ReturnType<typeof request.agent>,
  name: string,
) {
  const response = await agent.post('/trpc/organization.create').send({ name });
  return response;
}
