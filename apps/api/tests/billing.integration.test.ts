import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { usageLimitService } from '../src/modules/billing/billing.container';
import { extractInvitationToken, getLatestMailpitMessage, resetAuthData } from './auth-test-utils';
import { createOrganization, registerVerifiedUser } from './org-test-utils';

describe('free plan usage limits', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
    await fetch('http://localhost:8025/api/v1/messages', { method: 'DELETE' });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('counts members and reports zero projects and tasks before those tables exist', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const organizationId = created.body.result.data.id as string;

    await expect(usageLimitService.countMembers(organizationId)).resolves.toBe(1);
    await expect(usageLimitService.countProjects(organizationId)).resolves.toBe(0);
    await expect(
      usageLimitService.countTasksForProject(organizationId, organizationId),
    ).resolves.toBe(0);
  });

  it('blocks invitation accept when a free organization already has 5 members', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const organizationId = created.body.result.data.id as string;
    const slug = created.body.result.data.slug as string;

    for (let index = 1; index <= 4; index += 1) {
      const member = await registerVerifiedUser(app, {
        name: `Member ${index}`,
        email: `member${index}@example.com`,
      });
      await prisma.organizationMember.create({
        data: { organizationId, userId: member.user.id, role: 'member' },
      });
    }

    const invitee = await registerVerifiedUser(app, {
      name: 'Sixth User',
      email: 'sixth@example.com',
    });
    await owner.agent.post('/trpc/invitation.create').send({
      organizationSlug: slug,
      email: 'sixth@example.com',
      role: 'member',
    });
    const mail = await getLatestMailpitMessage();
    const token = extractInvitationToken(mail?.Text ?? '');

    const accept = await invitee.agent.post('/trpc/invitation.accept').send({ token });
    expect(accept.status).toBe(412);
    expect(accept.body.error.message).toContain('5 members');

    const membership = await prisma.organizationMember.findUnique({
      where: { organizationId_userId: { organizationId, userId: invitee.user.id } },
    });
    expect(membership).toBeNull();
  });

  it('shows plan name to members and plan usage to owners and admins', async () => {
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

    const ownerView = await owner.agent.get(
      `/trpc/billing.getSubscription?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    expect(ownerView.status).toBe(200);
    expect(ownerView.body.result.data.plan.name).toBe('Free');
    expect(ownerView.body.result.data.usage.members).toBe(3);

    const adminView = await admin.agent.get(
      `/trpc/billing.getSubscription?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    expect(adminView.body.result.data.usage.members).toBe(3);

    const memberView = await member.agent.get(
      `/trpc/billing.getSubscription?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    expect(memberView.status).toBe(200);
    expect(memberView.body.result.data.plan.name).toBe('Free');
    expect(memberView.body.result.data.usage).toBeNull();
  });
});
