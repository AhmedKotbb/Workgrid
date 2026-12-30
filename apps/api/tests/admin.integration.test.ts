import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { PasswordService } from '../src/lib/password.service';
import { SeedService } from '../src/modules/admin/seed.service';
import { resetAuthData } from './auth-test-utils';
import { createOrganization, registerVerifiedUser } from './org-test-utils';

describe('super admin access', () => {
  const app = createApp();
  const seedService = new SeedService(prisma, new PasswordService());

  beforeEach(async () => {
    await resetAuthData();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('seeds Super Admin from environment variables', async () => {
    const admin = await seedService.seedSuperAdmin('admin@workgrid.local', 'change-me-now');
    expect(admin.isSuperAdmin).toBe(true);
    expect(admin.emailVerifiedAt).toBeTruthy();
    expect(admin.passwordHash.startsWith('$argon2id$')).toBe(true);

    const agent = request.agent(app);
    const login = await agent.post('/trpc/auth.login').send({
      email: 'admin@workgrid.local',
      password: 'change-me-now',
    });
    expect(login.status).toBe(200);
    expect(login.body.result.data.isSuperAdmin).toBe(true);

    const ping = await agent.get('/trpc/admin.ping');
    expect(ping.status).toBe(200);
  });

  it('promotes an existing user without changing the password', async () => {
    const existing = await registerVerifiedUser(app, {
      name: 'Existing User',
      email: 'admin@workgrid.local',
      password: 'password123',
    });

    await seedService.seedSuperAdmin('admin@workgrid.local', 'change-me-now');
    const stored = await prisma.user.findUnique({ where: { id: existing.user.id } });
    expect(stored?.isSuperAdmin).toBe(true);

    const login = await existing.agent.post('/trpc/auth.login').send({
      email: 'admin@workgrid.local',
      password: 'password123',
    });
    expect(login.status).toBe(200);
  });

  it('fails seed when Super Admin environment variables are missing', async () => {
    await expect(seedService.seedSuperAdmin(undefined, 'change-me-now')).rejects.toThrow(
      'SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD are required to seed Super Admin',
    );
  });

  it('never grants Super Admin during registration', async () => {
    const agent = request.agent(app);
    const response = await agent.post('/trpc/auth.register').send({
      name: 'New User',
      email: 'new@example.com',
      password: 'password123',
    });
    expect(response.status).toBe(200);
    expect(response.body.result.data.isSuperAdmin).toBe(false);

    const stored = await prisma.user.findUnique({ where: { email: 'new@example.com' } });
    expect(stored?.isSuperAdmin).toBe(false);
  });

  it('rejects organization owners from admin procedures', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    await createOrganization(owner.agent, 'Acme Studio');

    const response = await owner.agent.get('/trpc/admin.ping');
    expect(response.status).toBe(403);
  });
});

describe('super admin organizations', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  async function createSuperAdmin() {
    const admin = await registerVerifiedUser(app, {
      name: 'Platform Admin',
      email: 'platform@example.com',
    });
    await prisma.user.update({
      where: { id: admin.user.id },
      data: { isSuperAdmin: true },
    });
    return admin;
  }

  it('lists organizations with status, plan, and member count', async () => {
    const admin = await createSuperAdmin();
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    await createOrganization(owner.agent, 'Acme Studio');

    const list = await admin.agent.get('/trpc/admin.listOrganizations');
    expect(list.status).toBe(200);
    expect(list.body.result.data).toHaveLength(1);
    expect(list.body.result.data[0].name).toBe('Acme Studio');
    expect(list.body.result.data[0].status).toBe('active');
    expect(list.body.result.data[0].plan.code).toBe('free');
    expect(list.body.result.data[0].memberCount).toBe(1);
  });

  it('suspends an organization and blocks member access until restore', async () => {
    const admin = await createSuperAdmin();
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const organizationId = created.body.result.data.id as string;
    const slug = created.body.result.data.slug as string;

    const suspended = await admin.agent
      .post('/trpc/admin.suspendOrganization')
      .send({ organizationId });
    expect(suspended.status).toBe(200);
    expect(suspended.body.result.data.status).toBe('suspended');

    const blocked = await owner.agent.get(
      `/trpc/organization.get?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    expect(blocked.status).toBe(404);

    const restored = await admin.agent
      .post('/trpc/admin.restoreOrganization')
      .send({ organizationId });
    expect(restored.status).toBe(200);
    expect(restored.body.result.data.status).toBe('active');

    const visible = await owner.agent.get(
      `/trpc/organization.get?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    expect(visible.status).toBe(200);
  });

  it('restores a soft-deleted organization', async () => {
    const admin = await createSuperAdmin();
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const organizationId = created.body.result.data.id as string;
    const slug = created.body.result.data.slug as string;

    await owner.agent.post('/trpc/organization.delete').send({ organizationSlug: slug });
    const restored = await admin.agent
      .post('/trpc/admin.restoreOrganization')
      .send({ organizationId });
    expect(restored.status).toBe(200);
    expect(restored.body.result.data.status).toBe('active');

    const visible = await owner.agent.get(
      `/trpc/organization.get?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    expect(visible.status).toBe(200);
  });
});

describe('super admin users', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('lists users with verification state and organization count', async () => {
    const admin = await registerVerifiedUser(app, {
      name: 'Platform Admin',
      email: 'platform@example.com',
    });
    await prisma.user.update({
      where: { id: admin.user.id },
      data: { isSuperAdmin: true },
    });
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    await createOrganization(owner.agent, 'Acme Studio');

    const list = await admin.agent.get('/trpc/admin.listUsers');
    expect(list.status).toBe(200);
    const ownerRow = list.body.result.data.find(
      (user: { email: string }) => user.email === 'owner@example.com',
    );
    expect(ownerRow.name).toBe('Owner User');
    expect(ownerRow.emailVerifiedAt).toBeTruthy();
    expect(ownerRow.organizationCount).toBe(1);

    const detail = await admin.agent.get(
      `/trpc/admin.getUser?input=${encodeURIComponent(JSON.stringify({ userId: owner.user.id }))}`,
    );
    expect(detail.status).toBe(200);
    expect(detail.body.result.data.memberships).toHaveLength(1);
    expect(detail.body.result.data.memberships[0].organization.name).toBe('Acme Studio');
    expect(detail.body.result.data.memberships[0].role).toBe('owner');
  });

  it('rejects organization owners from listing users', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const list = await owner.agent.get('/trpc/admin.listUsers');
    expect(list.status).toBe(403);
  });
});
