import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { getLatestMailpitMessage, resetAuthData } from './auth-test-utils';
import { createOrganization, registerVerifiedUser } from './org-test-utils';

describe('invitations.create', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
    await fetch('http://localhost:8025/api/v1/messages', { method: 'DELETE' });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('lets an admin invite a person and sends the invitation email', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const admin = await registerVerifiedUser(app, {
      name: 'Admin User',
      email: 'admin@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const organizationId = created.body.result.data.id as string;
    const slug = created.body.result.data.slug as string;

    await prisma.organizationMember.create({
      data: { organizationId, userId: admin.user.id, role: 'admin' },
    });

    const response = await admin.agent.post('/trpc/invitation.create').send({
      organizationSlug: slug,
      email: 'Alex@Example.com',
      role: 'member',
    });

    expect(response.status).toBe(200);
    expect(response.body.result.data.email).toBe('alex@example.com');
    expect(response.body.result.data.role).toBe('member');
    expect(response.body.result.data.status).toBe('pending');
    expect(response.body.result.data.tokenHash).toBeUndefined();

    const stored = await prisma.organizationInvitation.findFirst({
      where: { organizationId, email: 'alex@example.com' },
    });
    expect(stored?.status).toBe('pending');
    expect(stored?.tokenHash).toBeTruthy();

    const mail = await getLatestMailpitMessage();
    expect(mail?.Subject).toContain('Acme Studio');
    expect(mail?.Text).toContain('/invitations/');
  });

  it('lets an owner invite a person as admin', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');

    const response = await owner.agent.post('/trpc/invitation.create').send({
      organizationSlug: created.body.result.data.slug,
      email: 'new-admin@example.com',
      role: 'admin',
    });

    expect(response.status).toBe(200);
    expect(response.body.result.data.role).toBe('admin');
  });

  it('rejects invites from members', async () => {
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

    const response = await member.agent.post('/trpc/invitation.create').send({
      organizationSlug: created.body.result.data.slug,
      email: 'alex@example.com',
      role: 'member',
    });

    expect(response.status).toBe(403);
  });

  it('rejects a duplicate pending invitation for the same email', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const slug = created.body.result.data.slug as string;

    const first = await owner.agent.post('/trpc/invitation.create').send({
      organizationSlug: slug,
      email: 'alex@example.com',
      role: 'member',
    });
    expect(first.status).toBe(200);

    const duplicate = await owner.agent.post('/trpc/invitation.create').send({
      organizationSlug: slug,
      email: 'alex@example.com',
      role: 'admin',
    });
    expect(duplicate.status).toBe(409);
  });

  it('rejects inviting an existing member', async () => {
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

    const response = await owner.agent.post('/trpc/invitation.create').send({
      organizationSlug: created.body.result.data.slug,
      email: 'member@example.com',
      role: 'member',
    });

    expect(response.status).toBe(409);
  });

  it('hides invitations for another organization', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const stranger = await registerVerifiedUser(app, {
      name: 'Other User',
      email: 'other@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');

    const response = await stranger.agent.post('/trpc/invitation.create').send({
      organizationSlug: created.body.result.data.slug,
      email: 'alex@example.com',
      role: 'member',
    });

    expect(response.status).toBe(404);
  });

  it('rejects invitations that try to grant owner', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');

    const response = await owner.agent.post('/trpc/invitation.create').send({
      organizationSlug: created.body.result.data.slug,
      email: 'alex@example.com',
      role: 'owner',
    });

    expect(response.status).toBe(400);
  });
});
