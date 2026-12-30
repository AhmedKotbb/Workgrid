import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { resetAuthData } from './auth-test-utils';
import { createOrganization, registerVerifiedUser } from './org-test-utils';

describe('projects', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('lets owner, admin, and member create a project and adds the creator as a member', async () => {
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

    for (const actor of [owner, admin, member]) {
      const response = await actor.agent.post('/trpc/project.create').send({
        organizationSlug: slug,
        name: `${actor.user.name} Project`,
      });
      expect(response.status).toBe(200);
      const membership = await prisma.projectMember.findUnique({
        where: {
          projectId_userId: {
            projectId: response.body.result.data.id,
            userId: actor.user.id,
          },
        },
      });
      expect(membership).toBeTruthy();
    }
  });

  it('hides a project from members who are not project members and shows every project to admins', async () => {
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
      name: 'Secret Project',
    });
    const projectId = project.body.result.data.id as string;

    const hidden = await member.agent.get(
      `/trpc/project.get?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug, projectId }))}`,
    );
    expect(hidden.status).toBe(404);

    const memberList = await member.agent.get(
      `/trpc/project.list?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    expect(memberList.body.result.data).toHaveLength(0);

    const adminGet = await admin.agent.get(
      `/trpc/project.get?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug, projectId }))}`,
    );
    expect(adminGet.status).toBe(200);

    const adminList = await admin.agent.get(
      `/trpc/project.list?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    expect(adminList.body.result.data).toHaveLength(1);
  });

  it('blocks a fourth project on the free plan and hides archived projects from the default list', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const slug = created.body.result.data.slug as string;

    const ids: string[] = [];
    for (const name of ['One', 'Two', 'Three']) {
      const response = await owner.agent.post('/trpc/project.create').send({
        organizationSlug: slug,
        name,
      });
      ids.push(response.body.result.data.id);
    }

    const fourth = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Four',
    });
    expect(fourth.status).toBe(412);

    await prisma.project.update({
      where: { id: ids[0] },
      data: { isArchived: true, archivedAt: new Date() },
    });

    const list = await owner.agent.get(
      `/trpc/project.list?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    expect(list.body.result.data).toHaveLength(2);
  });

  it('lets owners, admins, and the creator update a project and blocks other members', async () => {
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
      name: 'Launch Plan',
    });
    const projectId = project.body.result.data.id as string;
    await prisma.projectMember.create({
      data: { organizationId, projectId, userId: member.user.id },
    });

    const creatorUpdate = await creator.agent.post('/trpc/project.update').send({
      organizationSlug: slug,
      projectId,
      status: 'active',
      priority: 'high',
    });
    expect(creatorUpdate.status).toBe(200);
    expect(creatorUpdate.body.result.data.status).toBe('active');

    const ownerUpdate = await owner.agent.post('/trpc/project.update').send({
      organizationSlug: slug,
      projectId,
      name: 'Launch Plan v2',
    });
    expect(ownerUpdate.status).toBe(200);

    const memberUpdate = await member.agent.post('/trpc/project.update').send({
      organizationSlug: slug,
      projectId,
      name: 'Nope',
    });
    expect(memberUpdate.status).toBe(403);

    const invalidStatus = await owner.agent.post('/trpc/project.update').send({
      organizationSlug: slug,
      projectId,
      status: 'archived',
    });
    expect(invalidStatus.status).toBe(400);
  });

  it('adds and removes project members and updates project access', async () => {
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

    const project = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Member Project',
    });
    const projectId = project.body.result.data.id as string;

    const addOutsider = await owner.agent.post('/trpc/project.addMember').send({
      organizationSlug: slug,
      projectId,
      userId: outsider.user.id,
    });
    expect(addOutsider.status).toBe(400);

    const addMember = await owner.agent.post('/trpc/project.addMember').send({
      organizationSlug: slug,
      projectId,
      userId: member.user.id,
    });
    expect(addMember.status).toBe(200);

    const visible = await member.agent.get(
      `/trpc/project.get?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug, projectId }))}`,
    );
    expect(visible.status).toBe(200);

    const remove = await owner.agent.post('/trpc/project.removeMember').send({
      organizationSlug: slug,
      projectId,
      userId: member.user.id,
    });
    expect(remove.status).toBe(200);

    const hidden = await member.agent.get(
      `/trpc/project.get?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug, projectId }))}`,
    );
    expect(hidden.status).toBe(404);
  });

  it('archives, restores, and permanently deletes projects with the required rules', async () => {
    const owner = await registerVerifiedUser(app, {
      name: 'Owner User',
      email: 'owner@example.com',
    });
    const created = await createOrganization(owner.agent, 'Acme Studio');
    const slug = created.body.result.data.slug as string;
    const project = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Archive Me',
    });
    const projectId = project.body.result.data.id as string;

    const deleteActive = await owner.agent.post('/trpc/project.delete').send({
      organizationSlug: slug,
      projectId,
    });
    expect(deleteActive.status).toBe(400);

    const archive = await owner.agent.post('/trpc/project.archive').send({
      organizationSlug: slug,
      projectId,
    });
    expect(archive.status).toBe(200);

    const updateArchived = await owner.agent.post('/trpc/project.update').send({
      organizationSlug: slug,
      projectId,
      name: 'Nope',
    });
    expect(updateArchived.status).toBe(400);

    const list = await owner.agent.get(
      `/trpc/project.list?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    expect(list.body.result.data).toHaveLength(0);

    const archived = await owner.agent.get(
      `/trpc/project.listArchived?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    expect(archived.body.result.data).toHaveLength(1);

    const restore = await owner.agent.post('/trpc/project.restore').send({
      organizationSlug: slug,
      projectId,
    });
    expect(restore.status).toBe(200);

    await owner.agent.post('/trpc/project.archive').send({ organizationSlug: slug, projectId });
    const deleted = await owner.agent.post('/trpc/project.delete').send({
      organizationSlug: slug,
      projectId,
    });
    expect(deleted.status).toBe(200);
    expect(await prisma.project.findUnique({ where: { id: projectId } })).toBeNull();
  });
});
