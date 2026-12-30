import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { resetAuthData } from './auth-test-utils';
import { createOrganization, registerVerifiedUser } from './org-test-utils';

describe('list view', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  async function setupProject() {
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
      name: 'List Project',
    });
    const projectId = project.body.result.data.id as string;
    await owner.agent.post('/trpc/project.addMember').send({
      organizationSlug: slug,
      projectId,
      userId: member.user.id,
    });
    return { owner, member, slug, projectId };
  }

  function listUrl(input: Record<string, unknown>) {
    return `/trpc/task.listByProject?input=${encodeURIComponent(JSON.stringify(input))}`;
  }

  it('returns list fields and filters by assignee', async () => {
    const { owner, member, slug, projectId } = await setupProject();
    const assigned = await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: 'Assigned task',
    });
    await owner.agent.post('/trpc/task.assign').send({
      organizationSlug: slug,
      taskId: assigned.body.result.data.id,
      assigneeUserId: member.user.id,
    });
    await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: 'Other task',
    });
    const label = await owner.agent.post('/trpc/label.create').send({
      organizationSlug: slug,
      projectId,
      name: 'Urgent work',
      color: '#dc2626',
    });
    await owner.agent.post('/trpc/task.addLabel').send({
      organizationSlug: slug,
      taskId: assigned.body.result.data.id,
      labelId: label.body.result.data.id,
    });

    const list = await owner.agent.get(
      listUrl({ organizationSlug: slug, projectId, assigneeUserId: member.user.id }),
    );

    expect(list.status).toBe(200);
    expect(list.body.result.data).toHaveLength(1);
    expect(list.body.result.data[0].title).toBe('Assigned task');
    expect(list.body.result.data[0].assignee.name).toBe('Member User');
    expect(list.body.result.data[0].labels[0].name).toBe('Urgent work');
    expect(list.body.result.data[0].status).toBe('todo');
    expect(list.body.result.data[0].priority).toBe('medium');
  });

  it('sorts by due date ascending and puts tasks with no due date last', async () => {
    const { owner, slug, projectId } = await setupProject();
    const later = await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: 'Later task',
    });
    const earlier = await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: 'Earlier task',
    });
    await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: 'No due date',
    });
    await owner.agent.post('/trpc/task.update').send({
      organizationSlug: slug,
      taskId: later.body.result.data.id,
      dueDate: '2026-12-31',
    });
    await owner.agent.post('/trpc/task.update').send({
      organizationSlug: slug,
      taskId: earlier.body.result.data.id,
      dueDate: '2026-12-01',
    });

    const list = await owner.agent.get(
      listUrl({ organizationSlug: slug, projectId, sortBy: 'dueDate', sortDir: 'asc' }),
    );

    expect(list.body.result.data.map((task: { title: string }) => task.title)).toEqual([
      'Earlier task',
      'Later task',
      'No due date',
    ]);
  });

  it('returns an empty list when filters match nothing', async () => {
    const { owner, slug, projectId } = await setupProject();
    await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: 'Todo task',
    });

    const list = await owner.agent.get(
      listUrl({ organizationSlug: slug, projectId, status: 'done' }),
    );

    expect(list.status).toBe(200);
    expect(list.body.result.data).toEqual([]);
  });

  it('rejects an invalid sort field', async () => {
    const { owner, slug, projectId } = await setupProject();
    const list = await owner.agent.get(
      listUrl({ organizationSlug: slug, projectId, sortBy: 'unknown' }),
    );
    expect(list.status).toBe(400);
  });
});
