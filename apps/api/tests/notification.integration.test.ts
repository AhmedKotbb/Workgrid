import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { resetAuthData } from './auth-test-utils';
import { createOrganization, registerVerifiedUser } from './org-test-utils';

describe('notifications', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  function listUrl() {
    return `/trpc/notification.list?input=${encodeURIComponent(JSON.stringify({}))}`;
  }

  it('creates an assignment notification and skips self-assignment', async () => {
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
    const project = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Notify Project',
    });
    const projectId = project.body.result.data.id as string;
    await owner.agent.post('/trpc/project.addMember').send({
      organizationSlug: slug,
      projectId,
      userId: member.user.id,
    });
    const task = await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: 'Assigned work',
    });

    await owner.agent.post('/trpc/task.assign').send({
      organizationSlug: slug,
      taskId: task.body.result.data.id,
      assigneeUserId: member.user.id,
    });

    const memberList = await member.agent.get(listUrl());
    expect(
      memberList.body.result.data.items.some(
        (item: { type: string }) => item.type === 'task_assigned',
      ),
    ).toBe(true);

    const selfTask = await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: 'Owner work',
    });
    await owner.agent.post('/trpc/task.assign').send({
      organizationSlug: slug,
      taskId: selfTask.body.result.data.id,
      assigneeUserId: owner.user.id,
    });
    const ownerList = await owner.agent.get(listUrl());
    expect(
      ownerList.body.result.data.items.filter(
        (item: { type: string }) => item.type === 'task_assigned',
      ),
    ).toHaveLength(0);
  });

  it('notifies an existing user about an invitation and a project membership', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const invitee = await registerVerifiedUser(app, {
      name: 'Invitee User',
      email: 'invitee@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const slug = created.body.result.data.slug as string;

    const invited = await owner.agent.post('/trpc/invitation.create').send({
      organizationSlug: slug,
      email: 'invitee@example.com',
      role: 'member',
    });
    expect(invited.status).toBe(200);

    const inviteeList = await invitee.agent.get(listUrl());
    expect(
      inviteeList.body.result.data.items.some(
        (item: { type: string }) => item.type === 'invitation_received',
      ),
    ).toBe(true);

    await invitee.agent.post('/trpc/invitation.accept').send({
      invitationId: invited.body.result.data.id,
    });
    const project = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Member Project',
    });
    await owner.agent.post('/trpc/project.addMember').send({
      organizationSlug: slug,
      projectId: project.body.result.data.id,
      userId: invitee.user.id,
    });

    const afterAdd = await invitee.agent.get(listUrl());
    expect(
      afterAdd.body.result.data.items.some(
        (item: { type: string }) => item.type === 'added_to_project',
      ),
    ).toBe(true);
  });

  it('does not notify the assignee when they comment on their own task', async () => {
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
    const project = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Comment Project',
    });
    const projectId = project.body.result.data.id as string;
    await owner.agent.post('/trpc/project.addMember').send({
      organizationSlug: slug,
      projectId,
      userId: member.user.id,
    });
    const task = await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: 'Commented task',
    });
    await owner.agent.post('/trpc/task.assign').send({
      organizationSlug: slug,
      taskId: task.body.result.data.id,
      assigneeUserId: member.user.id,
    });

    await member.agent.post('/trpc/comment.create').send({
      organizationSlug: slug,
      taskId: task.body.result.data.id,
      body: 'Working on it',
    });
    const selfComments = await member.agent.get(listUrl());
    expect(
      selfComments.body.result.data.items.filter(
        (item: { type: string }) => item.type === 'comment_on_assigned_task',
      ),
    ).toHaveLength(0);

    await owner.agent.post('/trpc/comment.create').send({
      organizationSlug: slug,
      taskId: task.body.result.data.id,
      body: 'Please review',
    });
    const afterOwner = await member.agent.get(listUrl());
    expect(
      afterOwner.body.result.data.items.some(
        (item: { type: string }) => item.type === 'comment_on_assigned_task',
      ),
    ).toBe(true);
  });

  it('prevents a user from marking another user notification as read', async () => {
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
    const project = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Private Notify',
    });
    await owner.agent.post('/trpc/project.addMember').send({
      organizationSlug: slug,
      projectId: project.body.result.data.id,
      userId: member.user.id,
    });

    const memberList = await member.agent.get(listUrl());
    const notificationId = memberList.body.result.data.items[0].id as string;
    const unreadBefore = await member.agent.get('/trpc/notification.unreadCount');
    expect(unreadBefore.body.result.data.count).toBeGreaterThan(0);

    const stolen = await owner.agent.post('/trpc/notification.markRead').send({ notificationId });
    expect(stolen.status).toBe(404);

    const marked = await member.agent.post('/trpc/notification.markRead').send({ notificationId });
    expect(marked.status).toBe(200);
    const unreadAfter = await member.agent.get('/trpc/notification.unreadCount');
    expect(unreadAfter.body.result.data.count).toBe(unreadBefore.body.result.data.count - 1);

    await member.agent.post('/trpc/notification.markAllRead').send();
    const unreadNone = await member.agent.get('/trpc/notification.unreadCount');
    expect(unreadNone.body.result.data.count).toBe(0);
  });
});
