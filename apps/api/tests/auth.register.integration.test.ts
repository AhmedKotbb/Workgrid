import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { extractToken, getLatestMailpitMessage, resetAuthData } from './auth-test-utils';

describe('auth.register', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
    await fetch('http://localhost:8025/api/v1/messages', { method: 'DELETE' });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('creates a user, session cookie, and verification email', async () => {
    const agent = request.agent(app);
    const response = await agent.post('/trpc/auth.register').send({
      name: 'Alex Rivera',
      email: 'Alex@Example.com',
      password: 'password123',
    });

    expect(response.status).toBe(200);
    expect(response.body.result.data.email).toBe('alex@example.com');
    expect(response.headers['set-cookie']?.[0]).toContain('workgrid_session=');

    const user = await prisma.user.findUnique({ where: { email: 'alex@example.com' } });
    expect(user?.passwordHash.startsWith('$argon2id$')).toBe(true);
    expect(await prisma.session.count()).toBe(1);

    const mail = await getLatestMailpitMessage();
    expect(mail?.Subject).toContain('Verify your Workgrid email');
    expect(extractToken(mail?.Text ?? '')).toBeTruthy();

    const me = await agent.get('/trpc/auth.me');
    expect(me.status).toBe(200);
    expect(me.body.result.data.email).toBe('alex@example.com');
  });

  it('rejects a duplicate email', async () => {
    await request(app).post('/trpc/auth.register').send({
      name: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'password123',
    });

    const response = await request(app).post('/trpc/auth.register').send({
      name: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'password123',
    });

    expect(response.status).toBe(409);
    expect(await prisma.user.count()).toBe(1);
  });
});
