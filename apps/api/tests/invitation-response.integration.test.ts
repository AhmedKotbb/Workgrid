import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import {
  extractInvitationToken,
  extractToken,
  getLatestMailpitMessage,
  resetAuthData,
} from './auth-test-utils';
import { createOrganization, registerVerifiedUser } from './org-test-utils';

async function inviteEmail(
  agent: ReturnType<typeof request.agent>,
  organizationSlug: string,
  email: string,
  role: 'admin' | 'member' = 'member',
) {
  const created = await agent.post('/trpc/invitation.create').send({
    organizationSlug,
    email,
    role,
  });
  const mail = await getLatestMailpitMessage();
  return {
    invitation: created.body.result.data as { id: string },
    token: extractInvitationToken(mail?.Text ?? ''),
  };
}

describe('invitation accept and reject', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
    await fetch('http://localhost:8025/api/v1/messages', { method: 'DELETE' });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('lets a verified matching user accept and creates membership with the invited role', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const invitee = await registerVerifiedUser(app, {
      name: 'Alex Rivera',
      email: 'alex@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const { token } = await inviteEmail(
      owner.agent,
      created.body.result.data.slug,
      'alex@example.com',
      'admin',
    );

    const details = await request(app).get(
      `/trpc/invitation.getByToken?input=${encodeURIComponent(JSON.stringify({ token }))}`,
    );
    expect(details.status).toBe(200);
    expect(details.body.result.data.organizationName).toBe('Acme Studio');

    const accept = await invitee.agent.post('/trpc/invitation.accept').send({ token });
    expect(accept.status).toBe(200);
    expect(accept.body.result.data.role).toBe('admin');

    const membership = await prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId: created.body.result.data.id,
          userId: invitee.user.id,
        },
      },
    });
    expect(membership?.role).toBe('admin');
  });

  it('rejects accept from an unverified matching user', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const { token } = await inviteEmail(
      owner.agent,
      created.body.result.data.slug,
      'alex@example.com',
    );

    const guest = request.agent(app);
    await guest.post('/trpc/auth.register').send({
      name: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'password123',
    });

    const accept = await guest.post('/trpc/invitation.accept').send({ token });
    expect(accept.status).toBe(403);
  });

  it('lets a guest register from the invitation, verify, then accept', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const { token } = await inviteEmail(
      owner.agent,
      created.body.result.data.slug,
      'alex@example.com',
    );

    const guest = request.agent(app);
    await guest.post('/trpc/auth.register').send({
      name: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'password123',
    });

    const mail = await getLatestMailpitMessage();
    const verificationToken = extractToken(mail?.Text ?? '');
    const verify = await guest.post('/trpc/auth.verifyEmail').send({ token: verificationToken });
    expect(verify.status).toBe(200);

    const accept = await guest.post('/trpc/invitation.accept').send({ token });
    expect(accept.status).toBe(200);

    const membership = await prisma.organizationMember.findFirst({
      where: { organizationId: created.body.result.data.id, user: { email: 'alex@example.com' } },
    });
    expect(membership?.role).toBe('member');
  });

  it('does not create membership when the invitee rejects', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const invitee = await registerVerifiedUser(app, {
      name: 'Alex Rivera',
      email: 'alex@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const { token } = await inviteEmail(
      owner.agent,
      created.body.result.data.slug,
      'alex@example.com',
    );

    const reject = await invitee.agent.post('/trpc/invitation.reject').send({ token });
    expect(reject.status).toBe(200);

    const membership = await prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId: created.body.result.data.id,
          userId: invitee.user.id,
        },
      },
    });
    expect(membership).toBeNull();

    const invitation = await prisma.organizationInvitation.findFirst({
      where: { email: 'alex@example.com' },
    });
    expect(invitation?.status).toBe('rejected');
  });

  it('rejects accept when the signed-in email does not match', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const other = await registerVerifiedUser(app, {
      name: 'Other User',
      email: 'other@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const { token } = await inviteEmail(
      owner.agent,
      created.body.result.data.slug,
      'alex@example.com',
    );

    const accept = await other.agent.post('/trpc/invitation.accept').send({ token });
    expect(accept.status).toBe(403);
  });

  it('lists pending invitations for the current user email', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const invitee = await registerVerifiedUser(app, {
      name: 'Alex Rivera',
      email: 'alex@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    await inviteEmail(owner.agent, created.body.result.data.slug, 'alex@example.com');

    const list = await invitee.agent.get('/trpc/invitation.listMine');
    expect(list.status).toBe(200);
    expect(list.body.result.data).toHaveLength(1);
    expect(list.body.result.data[0].organizationName).toBe('Acme Studio');
  });
});
