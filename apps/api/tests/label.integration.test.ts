import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { resetAuthData } from './auth-test-utils';
import { createOrganization, registerVerifiedUser } from './org-test-utils';

describe('labels', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('creates project labels, applies multiple labels, and rejects cross-project use', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const slug = created.body.result.data.slug as string;
    const projectA = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Project A',
    });
    const projectB = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Project B',
    });
    const projectAId = projectA.body.result.data.id as string;
    const projectBId = projectB.body.result.data.id as string;

    const labelA = await owner.agent.post('/trpc/label.create').send({
      organizationSlug: slug,
      projectId: projectAId,
      name: 'Design',
    });
    expect(labelA.status).toBe(200);
    expect(labelA.body.result.data.color).toBe('#64748b');

    const labelB = await owner.agent.post('/trpc/label.create').send({
      organizationSlug: slug,
      projectId: projectAId,
      name: 'Copy',
      color: '#ef4444',
    });
    expect(labelB.status).toBe(200);

    const taskA = await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId: projectAId,
      title: 'Task A',
    });
    const taskB = await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId: projectBId,
      title: 'Task B',
    });

    const applyFirst = await owner.agent.post('/trpc/task.addLabel').send({
      organizationSlug: slug,
      taskId: taskA.body.result.data.id,
      labelId: labelA.body.result.data.id,
    });
    const applySecond = await owner.agent.post('/trpc/task.addLabel').send({
      organizationSlug: slug,
      taskId: taskA.body.result.data.id,
      labelId: labelB.body.result.data.id,
    });
    expect(applyFirst.status).toBe(200);
    expect(applySecond.status).toBe(200);

    const listed = await owner.agent.get(
      `/trpc/label.listForTask?input=${encodeURIComponent(
        JSON.stringify({ organizationSlug: slug, taskId: taskA.body.result.data.id }),
      )}`,
    );
    expect(listed.body.result.data).toHaveLength(2);

    const crossProject = await owner.agent.post('/trpc/task.addLabel').send({
      organizationSlug: slug,
      taskId: taskB.body.result.data.id,
      labelId: labelA.body.result.data.id,
    });
    expect(crossProject.status).toBe(400);
  });
});
