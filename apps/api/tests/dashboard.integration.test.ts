import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { resetAuthData } from './auth-test-utils';
import { createOrganization, registerVerifiedUser } from './org-test-utils';

describe('personal dashboard', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  function dashboardUrl(slug: string) {
    return `/trpc/dashboard.personal?input=${encodeURIComponent(
      JSON.stringify({ organizationSlug: slug }),
    )}`;
  }

  it('returns only the current user assigned open tasks in the current organization', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const member = await registerVerifiedUser(app, {
      name: 'Member User',
      email: 'member@example.com',
    });
    const first = await createOrganization(owner.agent, 'Acme Studio');
    const second = await createOrganization(owner.agent, 'Beta Studio');
    const firstId = first.body.result.data.id as string;
    const firstSlug = first.body.result.data.slug as string;
    const secondSlug = second.body.result.data.slug as string;
    await prisma.organizationMember.create({
      data: { organizationId: firstId, userId: member.user.id, role: 'member' },
    });

    const project = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: firstSlug,
      name: 'Dash Project',
    });
    const projectId = project.body.result.data.id as string;
    await owner.agent.post('/trpc/project.addMember').send({
      organizationSlug: firstSlug,
      projectId,
      userId: member.user.id,
    });
    const assigned = await owner.agent.post('/trpc/task.create').send({
      organizationSlug: firstSlug,
      projectId,
      title: 'Member task',
    });
    await owner.agent.post('/trpc/task.assign').send({
      organizationSlug: firstSlug,
      taskId: assigned.body.result.data.id,
      assigneeUserId: member.user.id,
    });
    await owner.agent.post('/trpc/task.create').send({
      organizationSlug: firstSlug,
      projectId,
      title: 'Owner task',
    });

    const otherProject = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: secondSlug,
      name: 'Other Org Project',
    });
    const otherTask = await owner.agent.post('/trpc/task.create').send({
      organizationSlug: secondSlug,
      projectId: otherProject.body.result.data.id,
      title: 'Other org task',
    });
    await owner.agent.post('/trpc/task.assign').send({
      organizationSlug: secondSlug,
      taskId: otherTask.body.result.data.id,
      assigneeUserId: owner.user.id,
    });

    const dashboard = await member.agent.get(dashboardUrl(firstSlug));
    expect(dashboard.status).toBe(200);
    expect(dashboard.body.result.data.assignedOpenTasks).toHaveLength(1);
    expect(dashboard.body.result.data.assignedOpenTasks[0].title).toBe('Member task');
    expect(dashboard.body.result.data.projects).toHaveLength(1);

    const switched = await owner.agent.get(dashboardUrl(secondSlug));
    expect(switched.body.result.data.assignedOpenTasks).toHaveLength(1);
    expect(switched.body.result.data.assignedOpenTasks[0].title).toBe('Other org task');
  });

  it('lists overdue tasks and excludes archived projects', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const slug = created.body.result.data.slug as string;
    const project = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Overdue Project',
    });
    const projectId = project.body.result.data.id as string;
    const task = await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: 'Late task',
    });
    await owner.agent.post('/trpc/task.assign').send({
      organizationSlug: slug,
      taskId: task.body.result.data.id,
      assigneeUserId: owner.user.id,
    });
    const yesterday = new Date();
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    await owner.agent.post('/trpc/task.update').send({
      organizationSlug: slug,
      taskId: task.body.result.data.id,
      dueDate: yesterday.toISOString().slice(0, 10),
    });

    const dashboard = await owner.agent.get(dashboardUrl(slug));
    expect(dashboard.body.result.data.overdueTasks).toHaveLength(1);
    expect(dashboard.body.result.data.overdueTasks[0].title).toBe('Late task');

    await owner.agent.post('/trpc/project.archive').send({ organizationSlug: slug, projectId });
    const archived = await owner.agent.get(dashboardUrl(slug));
    expect(archived.body.result.data.assignedOpenTasks).toHaveLength(0);
    expect(archived.body.result.data.overdueTasks).toHaveLength(0);
    expect(archived.body.result.data.projects).toHaveLength(0);
  });
});

describe('organization dashboard', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns organization counts for admins and blocks members', async () => {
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
    const project = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Counted Project',
    });
    const projectId = project.body.result.data.id as string;
    await owner.agent.post('/trpc/project.update').send({
      organizationSlug: slug,
      projectId,
      status: 'active',
    });
    const task = await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      title: 'Counted task',
    });
    await owner.agent.post('/trpc/task.update').send({
      organizationSlug: slug,
      taskId: task.body.result.data.id,
      status: 'in_progress',
    });
    await owner.agent.post('/trpc/task.create').send({
      organizationSlug: slug,
      projectId,
      parentTaskId: task.body.result.data.id,
      title: 'Counted subtask',
    });

    const url = `/trpc/dashboard.organization?input=${encodeURIComponent(
      JSON.stringify({ organizationSlug: slug }),
    )}`;
    const adminDashboard = await admin.agent.get(url);
    expect(adminDashboard.status).toBe(200);
    expect(adminDashboard.body.result.data.memberCount).toBe(3);
    expect(adminDashboard.body.result.data.projectCounts.active).toBe(1);
    expect(adminDashboard.body.result.data.taskCounts.in_progress).toBe(1);
    expect(adminDashboard.body.result.data.taskCounts.todo).toBe(1);

    const memberDashboard = await member.agent.get(url);
    expect(memberDashboard.status).toBe(403);
  });
});
