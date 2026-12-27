import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { TokenService } from '../src/lib/token.service';
import { extractToken, getLatestMailpitMessage, resetAuthData } from './auth-test-utils';

describe('auth.verifyEmail', () => {
  const app = createApp();
  const tokens = new TokenService();

  beforeEach(async () => {
    await resetAuthData();
    await fetch('http://localhost:8025/api/v1/messages', { method: 'DELETE' });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('verifies a valid token', async () => {
    await request(app).post('/trpc/auth.register').send({
      name: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'password123',
    });

    const mail = await getLatestMailpitMessage();
    const token = extractToken(mail?.Text ?? '');
    const response = await request(app).post('/trpc/auth.verifyEmail').send({ token });

    expect(response.status).toBe(200);
    expect(response.body.result.data.emailVerifiedAt).toBeTruthy();
  });

  it('rejects a used token', async () => {
    await request(app).post('/trpc/auth.register').send({
      name: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'password123',
    });

    const mail = await getLatestMailpitMessage();
    const token = extractToken(mail?.Text ?? '');
    await request(app).post('/trpc/auth.verifyEmail').send({ token });

    const second = await request(app).post('/trpc/auth.verifyEmail').send({ token });
    expect(second.status).toBe(400);
  });

  it('rejects an expired token', async () => {
    const register = await request(app).post('/trpc/auth.register').send({
      name: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'password123',
    });

    const rawToken = 'expired-token-value';
    await prisma.emailVerificationToken.create({
      data: {
        userId: register.body.result.data.id,
        tokenHash: tokens.hashToken(rawToken),
        expiresAt: new Date(Date.now() - 1000),
      },
    });

    const response = await request(app).post('/trpc/auth.verifyEmail').send({ token: rawToken });
    expect(response.status).toBe(400);
  });
});
