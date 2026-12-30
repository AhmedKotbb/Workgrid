import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { resetAuthData } from './auth-test-utils';
import { createOrganization, registerVerifiedUser } from './org-test-utils';

describe('kanban board', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns only current project top-level tasks for the board', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const slug = created.body.result.data.slug as string;
    const project = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Board Project',
    });
    const otherProject = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Other Project',
    });
    const projectId = project.body.result.data.id as string;
    const parent = await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: 'Board parent',
    });
    await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      parentTaskId: parent.body.result.data.id,
      title: 'Hidden subtask',
    });
    await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId: otherProject.body.result.data.id,
      title: 'Other project task',
    });

    const list = await owner.agent.get(
      `/trpc/task.listByProject?input=${encodeURIComponent(
        JSON.stringify({ organizationSlug: slug, projectId }),
      )}`,
    );

    expect(list.status).toBe(200);
    expect(list.body.result.data).toHaveLength(1);
    expect(list.body.result.data[0].title).toBe('Board parent');
  });

  it('persists a status change from the board', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const slug = created.body.result.data.slug as string;
    const project = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Board Project',
    });
    const task = await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId: project.body.result.data.id,
      title: 'Move me',
    });

    const updated = await owner.agent.post('/trpc/task.updateStatus').send({
      organizationSlug: slug,
      taskId: task.body.result.data.id,
      status: 'in_progress',
    });

    expect(updated.status).toBe(200);
    expect(updated.body.result.data.status).toBe('in_progress');

    const stored = await prisma.task.findUnique({ where: { id: task.body.result.data.id } });
    expect(stored?.status).toBe('in_progress');
  });

  it('blocks members without project access from loading the board', async () => {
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
      name: 'Private Project',
    });

    const list = await member.agent.get(
      `/trpc/task.listByProject?input=${encodeURIComponent(
        JSON.stringify({ organizationSlug: slug, projectId: project.body.result.data.id }),
      )}`,
    );

    expect(list.status).toBe(404);
  });

  it('rejects status changes on an archived board', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const slug = created.body.result.data.slug as string;
    const project = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Archived Project',
    });
    const projectId = project.body.result.data.id as string;
    const task = await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: 'Read only task',
    });
    await owner.agent.post('/trpc/project.archive').send({ organizationSlug: slug, projectId });

    const list = await owner.agent.get(
      `/trpc/task.listByProject?input=${encodeURIComponent(
        JSON.stringify({ organizationSlug: slug, projectId }),
      )}`,
    );
    expect(list.status).toBe(200);
    expect(list.body.result.data).toHaveLength(1);

    const updated = await owner.agent.post('/trpc/task.updateStatus').send({
      organizationSlug: slug,
      taskId: task.body.result.data.id,
      status: 'done',
    });
    expect(updated.status).toBe(400);
  });
});
