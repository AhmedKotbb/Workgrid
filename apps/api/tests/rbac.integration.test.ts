import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { resetAuthData } from './auth-test-utils';
import { createOrganization, registerVerifiedUser } from './org-test-utils';

describe('rbac', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns unauthorized when the session is missing', async () => {
    const response = await request(app).get('/trpc/organization.listMine');
    expect(response.status).toBe(401);
  });

  it('returns forbidden when a member updates settings', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const member = await registerVerifiedUser(app, {
      name: 'Member User',
      email: 'member@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    await prisma.organizationMember.create({
      data: {
        organizationId: created.body.result.data.id,
        userId: member.user.id,
        role: 'member',
      },
    });

    const response = await member.agent.post('/trpc/organization.update').send({
      organizationSlug: created.body.result.data.slug,
      name: 'Nope',
    });
    expect(response.status).toBe(403);
  });

  it('returns not found for cross-tenant access', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const stranger = await registerVerifiedUser(app, {
      name: 'Other User',
      email: 'other@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');

    const response = await stranger.agent.get(
      `/trpc/organization.get?input=${encodeURIComponent(
        JSON.stringify({ organizationSlug: created.body.result.data.slug }),
      )}`,
    );
    expect(response.status).toBe(404);
  });

  it('rejects organization owners from super admin procedures', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });

    const response = await owner.agent.get('/trpc/admin.ping');
    expect(response.status).toBe(403);
  });

  it('allows a super admin to call platform procedures', async () => {
    const admin = await registerVerifiedUser(app, {
      name: 'Platform Admin',
      email: 'platform@example.com',
    });
    await prisma.user.update({
      where: { id: admin.user.id },
      data: { isSuperAdmin: true },
    });

    const response = await admin.agent.get('/trpc/admin.ping');
    expect(response.status).toBe(200);
  });
});
