import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { resetAuthData } from './auth-test-utils';

describe('profile', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('updates the current user name and changes password', async () => {
    const agent = request.agent(app);
    await agent.post('/trpc/auth.register').send({
      name: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'password123',
    });

    const profile = await agent.post('/trpc/user.updateProfile').send({
      name: 'Alex Updated',
    });
    expect(profile.status).toBe(200);
    expect(profile.body.result.data.name).toBe('Alex Updated');

    const wrongPassword = await agent.post('/trpc/auth.changePassword').send({
      currentPassword: 'wrong-password',
      newPassword: 'newpassword123',
    });
    expect(wrongPassword.status).toBe(400);

    const changed = await agent.post('/trpc/auth.changePassword').send({
      currentPassword: 'password123',
      newPassword: 'newpassword123',
    });
    expect(changed.status).toBe(200);

    const login = await request(app).post('/trpc/auth.login').send({
      email: 'alex@example.com',
      password: 'newpassword123',
    });
    expect(login.status).toBe(200);
  });

  it('rejects profile updates without a session', async () => {
    const response = await request(app).post('/trpc/user.updateProfile').send({
      name: 'No Session',
    });

    expect(response.status).toBe(401);
  });
});
