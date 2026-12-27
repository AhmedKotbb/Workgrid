import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { extractToken, getLatestMailpitMessage, resetAuthData } from './auth-test-utils';

describe('auth password reset', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
    await fetch('http://localhost:8025/api/v1/messages', { method: 'DELETE' });
    await request(app).post('/trpc/auth.register').send({
      name: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'password123',
    });
    await fetch('http://localhost:8025/api/v1/messages', { method: 'DELETE' });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns a generic success message for unknown emails', async () => {
    const response = await request(app).post('/trpc/auth.requestPasswordReset').send({
      email: 'missing@example.com',
    });

    expect(response.status).toBe(200);
    expect(response.body.result.data.success).toBe(true);
  });

  it('resets the password and ends old sessions', async () => {
    const oldSession = request.agent(app);
    await oldSession.post('/trpc/auth.login').send({
      email: 'alex@example.com',
      password: 'password123',
    });

    await request(app).post('/trpc/auth.requestPasswordReset').send({
      email: 'alex@example.com',
    });

    const mail = await getLatestMailpitMessage();
    const token = extractToken(mail?.Text ?? '');
    const reset = await request.agent(app).post('/trpc/auth.resetPassword').send({
      token,
      password: 'newpassword123',
    });

    expect(reset.status).toBe(200);

    const oldMe = await oldSession.get('/trpc/auth.me');
    expect(oldMe.status).toBe(401);

    const login = await request(app).post('/trpc/auth.login').send({
      email: 'alex@example.com',
      password: 'newpassword123',
    });
    expect(login.status).toBe(200);
  });
});
