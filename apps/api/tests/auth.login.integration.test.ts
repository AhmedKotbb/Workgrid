import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { resetAuthData } from './auth-test-utils';

describe('auth.login and auth.logout', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
    await request(app).post('/trpc/auth.register').send({
      name: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'password123',
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('logs in before email verification', async () => {
    const agent = request.agent(app);
    const response = await agent.post('/trpc/auth.login').send({
      email: 'alex@example.com',
      password: 'password123',
    });

    expect(response.status).toBe(200);
    expect(response.body.result.data.emailVerifiedAt).toBeNull();

    const me = await agent.get('/trpc/auth.me');
    expect(me.status).toBe(200);
    expect(me.body.result.data.email).toBe('alex@example.com');
  });

  it('returns a generic error for invalid credentials', async () => {
    const response = await request(app).post('/trpc/auth.login').send({
      email: 'alex@example.com',
      password: 'wrong-password',
    });

    expect(response.status).toBe(401);
    expect(response.body.error.message).toBe('Invalid email or password');
  });

  it('logs out the current session', async () => {
    const agent = request.agent(app);
    await agent.post('/trpc/auth.login').send({
      email: 'alex@example.com',
      password: 'password123',
    });

    const logout = await agent.post('/trpc/auth.logout').send({});
    expect(logout.status).toBe(200);

    const me = await agent.get('/trpc/auth.me');
    expect(me.status).toBe(401);
  });
});
