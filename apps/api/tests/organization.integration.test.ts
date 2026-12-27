import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { resetAuthData } from './auth-test-utils';
import { createOrganization, registerVerifiedUser } from './org-test-utils';

describe('organizations', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('creates an organization for a verified user as owner on the free plan', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });

    const response = await createOrganization(owner.agent, 'Acme Studio');
    expect(response.status).toBe(200);
    expect(response.body.result.data.slug).toBe('acme-studio');
    expect(response.body.result.data.plan.code).toBe('free');

    const membership = await prisma.organizationMember.findFirst({
      where: { userId: owner.user.id },
    });
    expect(membership?.role).toBe('owner');
  });

  it('rejects organization creation for unverified users', async () => {
    const agent = request.agent(app);
    await agent.post('/trpc/auth.register').send({
      name: 'Unverified User',
      email: 'unverified@example.com',
      password: 'password123',
    });

    const response = await createOrganization(agent, 'Blocked Org');
    expect(response.status).toBe(403);
  });

  it('lists memberships and hides organizations the user does not belong to', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const stranger = await registerVerifiedUser(app, {
      name: 'Other User',
      email: 'other@example.com',
    });

    const created = await createOrganization(owner.agent, 'Acme Studio');
    const slug = created.body.result.data.slug as string;

    const list = await owner.agent.get('/trpc/organization.listMine');
    expect(list.body.result.data).toHaveLength(1);

    const hidden = await stranger.agent.get(
      `/trpc/organization.get?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    expect(hidden.status).toBe(404);
  });

  it('lets members view settings and blocks members from updating them', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const member = await registerVerifiedUser(app, {
      name: 'Member User',
      email: 'member@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const organizationId = created.body.result.data.id as string;
    const slug = created.body.result.data.slug as string;

    await prisma.organizationMember.create({
      data: { organizationId, userId: member.user.id, role: 'member' },
    });

    const view = await member.agent.get(
      `/trpc/organization.get?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    expect(view.status).toBe(200);

    const update = await member.agent.post('/trpc/organization.update').send({
      organizationSlug: slug,
      name: 'Nope',
    });
    expect(update.status).toBe(403);
  });

  it('rejects a duplicate slug on update', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    await createOrganization(owner.agent, 'First Org');
    const second = await createOrganization(owner.agent, 'Second Org');

    const response = await owner.agent.post('/trpc/organization.update').send({
      organizationSlug: second.body.result.data.slug,
      slug: 'first-org',
    });
    expect(response.status).toBe(409);
  });

  it('manages members, leave, ownership transfer, and soft delete', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const admin = await registerVerifiedUser(app, {
      name: 'Admin User',
      email: 'admin@example.com',
    });
    const member = await registerVerifiedUser(app, {
      name: 'Member User',
      email: 'member@example.com',
    });

    const created = await createOrganization(owner.agent, 'Acme Studio');
    const organizationId = created.body.result.data.id as string;
    const slug = created.body.result.data.slug as string;

    await prisma.organizationMember.create({
      data: { organizationId, userId: admin.user.id, role: 'admin' },
    });
    await prisma.organizationMember.create({
      data: { organizationId, userId: member.user.id, role: 'member' },
    });

    const members = await owner.agent.get(
      `/trpc/organization.listMembers?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    expect(members.body.result.data).toHaveLength(3);

    const promote = await admin.agent.post('/trpc/organization.updateMemberRole').send({
      organizationSlug: slug,
      userId: member.user.id,
      role: 'admin',
    });
    expect(promote.status).toBe(200);

    await admin.agent.post('/trpc/organization.updateMemberRole').send({
      organizationSlug: slug,
      userId: member.user.id,
      role: 'member',
    });

    const removeOwner = await admin.agent.post('/trpc/organization.removeMember').send({
      organizationSlug: slug,
      userId: owner.user.id,
    });
    expect(removeOwner.status).toBe(403);

    const leaveOwner = await owner.agent.post('/trpc/organization.leave').send({
      organizationSlug: slug,
    });
    expect(leaveOwner.status).toBe(400);

    const leaveMember = await member.agent.post('/trpc/organization.leave').send({
      organizationSlug: slug,
    });
    expect(leaveMember.status).toBe(200);

    await prisma.organizationMember.create({
      data: { organizationId, userId: member.user.id, role: 'member' },
    });

    const transfer = await owner.agent.post('/trpc/organization.transferOwnership').send({
      organizationSlug: slug,
      userId: member.user.id,
    });
    expect(transfer.status).toBe(200);

    const previousOwner = await prisma.organizationMember.findUnique({
      where: { organizationId_userId: { organizationId, userId: owner.user.id } },
    });
    expect(previousOwner?.role).toBe('admin');

    const adminDelete = await owner.agent.post('/trpc/organization.delete').send({
      organizationSlug: slug,
    });
    expect(adminDelete.status).toBe(403);

    const deleted = await member.agent.post('/trpc/organization.delete').send({
      organizationSlug: slug,
    });
    expect(deleted.status).toBe(200);

    const hidden = await member.agent.get(
      `/trpc/organization.get?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    expect(hidden.status).toBe(404);
  });
});
