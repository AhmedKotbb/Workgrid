import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { invitationService } from '../src/modules/invitations/invitation.container';
import { extractInvitationToken, getLatestMailpitMessage, resetAuthData } from './auth-test-utils';
import { createOrganization, registerVerifiedUser } from './org-test-utils';

async function inviteEmail(
  agent: ReturnType<typeof request.agent>,
  organizationSlug: string,
  email: string,
) {
  const created = await agent.post('/trpc/invitation.create').send({
    organizationSlug,
    email,
    role: 'member',
  });
  const mail = await getLatestMailpitMessage();
  return {
    invitation: created.body.result.data as { id: string },
    token: extractInvitationToken(mail?.Text ?? '') as string,
  };
}

describe('invitation expiry, resend, and revoke', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
    await fetch('http://localhost:8025/api/v1/messages', { method: 'DELETE' });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('marks overdue pending invitations as expired and blocks accept', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const invitee = await registerVerifiedUser(app, {
      name: 'Alex Rivera',
      email: 'alex@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const { invitation, token } = await inviteEmail(
      owner.agent,
      created.body.result.data.slug,
      'alex@example.com',
    );

    await prisma.organizationInvitation.update({
      where: { id: invitation.id },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });

    const acceptBeforeJob = await invitee.agent.post('/trpc/invitation.accept').send({ token });
    expect(acceptBeforeJob.status).toBe(400);

    await invitationService.expireOverdue();
    const stored = await prisma.organizationInvitation.findUnique({ where: { id: invitation.id } });
    expect(stored?.status).toBe('expired');

    const acceptAfterJob = await invitee.agent.post('/trpc/invitation.accept').send({ token });
    expect(acceptAfterJob.status).toBe(400);
  });

  it('resends with a new token and invalidates the previous link', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const invitee = await registerVerifiedUser(app, {
      name: 'Alex Rivera',
      email: 'alex@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const slug = created.body.result.data.slug as string;
    const { invitation, token: oldToken } = await inviteEmail(
      owner.agent,
      slug,
      'alex@example.com',
    );

    const resent = await owner.agent.post('/trpc/invitation.resend').send({
      organizationSlug: slug,
      invitationId: invitation.id,
    });
    expect(resent.status).toBe(200);

    const mail = await getLatestMailpitMessage();
    const newToken = extractInvitationToken(mail?.Text ?? '');
    expect(newToken).toBeTruthy();
    expect(newToken).not.toBe(oldToken);

    const oldAccept = await invitee.agent.post('/trpc/invitation.accept').send({ token: oldToken });
    expect(oldAccept.status).toBe(404);

    const newAccept = await invitee.agent.post('/trpc/invitation.accept').send({ token: newToken });
    expect(newAccept.status).toBe(200);
  });

  it('revokes a pending invitation so the old link cannot be accepted', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const invitee = await registerVerifiedUser(app, {
      name: 'Alex Rivera',
      email: 'alex@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const slug = created.body.result.data.slug as string;
    const { invitation, token } = await inviteEmail(owner.agent, slug, 'alex@example.com');

    const revoke = await owner.agent.post('/trpc/invitation.revoke').send({
      organizationSlug: slug,
      invitationId: invitation.id,
    });
    expect(revoke.status).toBe(200);

    const accept = await invitee.agent.post('/trpc/invitation.accept').send({ token });
    expect(accept.status).toBe(400);
  });

  it('lists pending invitations for owners and admins and hides them from members', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const member = await registerVerifiedUser(app, {
      name: 'Member User',
      email: 'member@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const slug = created.body.result.data.slug as string;
    await inviteEmail(owner.agent, slug, 'alex@example.com');
    await prisma.organizationMember.create({
      data: {
        organizationId: created.body.result.data.id,
        userId: member.user.id,
        role: 'member',
      },
    });

    const ownerList = await owner.agent.get(
      `/trpc/invitation.list?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    expect(ownerList.status).toBe(200);
    expect(ownerList.body.result.data).toHaveLength(1);
    expect(ownerList.body.result.data[0].email).toBe('alex@example.com');

    const memberList = await member.agent.get(
      `/trpc/invitation.list?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    expect(memberList.status).toBe(403);
  });
});
