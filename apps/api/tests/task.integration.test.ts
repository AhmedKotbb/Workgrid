import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { resetAuthData } from './auth-test-utils';
import { createOrganization, registerVerifiedUser } from './org-test-utils';

describe('tasks', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('creates a task with default status and priority and lets project members edit it', async () => {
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
      name: 'Task Project',
    });
    const projectId = project.body.result.data.id as string;
    await owner.agent.post('/trpc/project.addMember').send({
      organizationSlug: slug,
      projectId,
      userId: member.user.id,
    });

    const missingTitle = await member.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: '',
    });
    expect(missingTitle.status).toBe(400);

    const createdTask = await member.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: 'Write copy',
    });
    expect(createdTask.status).toBe(200);
    expect(createdTask.body.result.data.status).toBe('todo');
    expect(createdTask.body.result.data.priority).toBe('medium');

    const updated = await member.agent.post('/trpc/task.update').send({
      organizationSlug: slug,
      taskId: createdTask.body.result.data.id,
      title: 'Write homepage copy',
    });
    expect(updated.status).toBe(200);
    expect(updated.body.result.data.title).toBe('Write homepage copy');
  });

  it('lets owners edit tasks in projects they do not belong to and blocks archived writes', async () => {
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
    const project = await member.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Member Project',
    });
    const projectId = project.body.result.data.id as string;
    const task = await member.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: 'Member task',
    });

    const ownerUpdate = await owner.agent.post('/trpc/task.update').send({
      organizationSlug: slug,
      taskId: task.body.result.data.id,
      description: 'Owner edit',
    });
    expect(ownerUpdate.status).toBe(200);

    await owner.agent.post('/trpc/project.archive').send({ organizationSlug: slug, projectId });
    const archivedWrite = await member.agent.post('/trpc/task.update').send({
      organizationSlug: slug,
      taskId: task.body.result.data.id,
      title: 'Nope',
    });
    expect(archivedWrite.status).toBe(400);
  });

  it('blocks the 101st task on a free project', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const organizationId = created.body.result.data.id as string;
    const slug = created.body.result.data.slug as string;
    const project = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Limit Project',
    });
    const projectId = project.body.result.data.id as string;

    await prisma.task.createMany({
      data: Array.from({ length: 100 }, (_, index) => ({
        organizationId,
        projectId,
        title: `Task ${index + 1}`,
        createdByUserId: owner.user.id,
      })),
    });

    const blocked = await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: 'One too many',
    });
    expect(blocked.status).toBe(412);
  });

  it('assigns tasks only to project members and updates status, priority, and due date', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const member = await registerVerifiedUser(app, {
      name: 'Member User',
      email: 'member@example.com',
    });
    const outsider = await registerVerifiedUser(app, {
      name: 'Outsider User',
      email: 'outsider@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const organizationId = created.body.result.data.id as string;
    const slug = created.body.result.data.slug as string;
    await prisma.organizationMember.create({
      data: { organizationId, userId: member.user.id, role: 'member' },
    });
    await prisma.organizationMember.create({
      data: { organizationId, userId: outsider.user.id, role: 'member' },
    });
    const project = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Assign Project',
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
      title: 'Assignable task',
    });
    const taskId = task.body.result.data.id as string;

    const badAssign = await owner.agent.post('/trpc/task.assign').send({
      organizationSlug: slug,
      taskId,
      assigneeUserId: outsider.user.id,
    });
    expect(badAssign.status).toBe(400);

    const assigned = await owner.agent.post('/trpc/task.assign').send({
      organizationSlug: slug,
      taskId,
      assigneeUserId: member.user.id,
    });
    expect(assigned.status).toBe(200);
    expect(assigned.body.result.data.assigneeUserId).toBe(member.user.id);

    const updated = await owner.agent.post('/trpc/task.update').send({
      organizationSlug: slug,
      taskId,
      status: 'in_progress',
      priority: 'high',
      dueDate: '2026-12-31',
    });
    expect(updated.status).toBe(200);
    expect(updated.body.result.data.status).toBe('in_progress');
    expect(updated.body.result.data.priority).toBe('high');

    const done = await owner.agent.post('/trpc/task.update').send({
      organizationSlug: slug,
      taskId,
      status: 'done',
    });
    expect(done.body.result.data.completedAt).toBeTruthy();

    const unassigned = await owner.agent.post('/trpc/task.assign').send({
      organizationSlug: slug,
      taskId,
      assigneeUserId: null,
    });
    expect(unassigned.body.result.data.assigneeUserId).toBeNull();
  });

  it('creates subtasks under a parent and rejects nested subtasks', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const slug = created.body.result.data.slug as string;
    const project = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Subtask Project',
    });
    const projectId = project.body.result.data.id as string;
    const parent = await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: 'Parent task',
    });
    const parentId = parent.body.result.data.id as string;

    const subtask = await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      parentTaskId: parentId,
      title: 'Child task',
    });
    expect(subtask.status).toBe(200);
    expect(subtask.body.result.data.parentTaskId).toBe(parentId);

    const nested = await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      parentTaskId: subtask.body.result.data.id,
      title: 'Grandchild',
    });
    expect(nested.status).toBe(400);

    const list = await owner.agent.get(
      `/trpc/task.listByProject?input=${encodeURIComponent(
        JSON.stringify({ organizationSlug: slug, projectId }),
      )}`,
    );
    expect(list.body.result.data).toHaveLength(1);

    const detail = await owner.agent.get(
      `/trpc/task.get?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug, taskId: parentId }))}`,
    );
    expect(detail.body.result.data.subtasks).toHaveLength(1);
  });

  it('lets the creator, owner, and admin delete tasks and blocks other members', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const creator = await registerVerifiedUser(app, {
      name: 'Creator User',
      email: 'creator@example.com',
    });
    const member = await registerVerifiedUser(app, {
      name: 'Member User',
      email: 'member@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const organizationId = created.body.result.data.id as string;
    const slug = created.body.result.data.slug as string;
    await prisma.organizationMember.create({
      data: { organizationId, userId: creator.user.id, role: 'member' },
    });
    await prisma.organizationMember.create({
      data: { organizationId, userId: member.user.id, role: 'member' },
    });
    const project = await creator.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Delete Project',
    });
    const projectId = project.body.result.data.id as string;
    await creator.agent.post('/trpc/project.addMember').send({
      organizationSlug: slug,
      projectId,
      userId: member.user.id,
    });

    const ownTask = await creator.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: 'Creator task',
    });
    const otherTask = await creator.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: 'Shared task',
    });
    await creator.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      parentTaskId: otherTask.body.result.data.id,
      title: 'Child of shared',
    });

    const blocked = await member.agent.post('/trpc/task.delete').send({
      organizationSlug: slug,
      taskId: otherTask.body.result.data.id,
    });
    expect(blocked.status).toBe(403);

    const creatorDelete = await creator.agent.post('/trpc/task.delete').send({
      organizationSlug: slug,
      taskId: ownTask.body.result.data.id,
    });
    expect(creatorDelete.status).toBe(200);

    const ownerDelete = await owner.agent.post('/trpc/task.delete').send({
      organizationSlug: slug,
      taskId: otherTask.body.result.data.id,
    });
    expect(ownerDelete.status).toBe(200);
    expect(
      await prisma.task.findFirst({ where: { parentTaskId: otherTask.body.result.data.id } }),
    ).toBeNull();
  });
});
