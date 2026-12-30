import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { resetAuthData } from './auth-test-utils';
import { createOrganization, registerVerifiedUser } from './org-test-utils';

describe('comments', () => {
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
    const admin = await registerVerifiedUser(app, {
      name: 'Admin User',
      email: 'admin@example.com',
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
      data: { organizationId, userId: admin.user.id, role: 'admin' },
    });
    await prisma.organizationMember.create({
      data: { organizationId, userId: member.user.id, role: 'member' },
    });
    await prisma.organizationMember.create({
      data: { organizationId, userId: outsider.user.id, role: 'member' },
    });

    const project = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Website',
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
      title: 'Write copy',
    });

    return {
      owner,
      admin,
      member,
      outsider,
      slug,
      projectId,
      taskId: task.body.result.data.id as string,
    };
  }

  it('lets project members list and add comments oldest first', async () => {
    const { member, slug, taskId } = await setupProject();

    const first = await member.agent.post('/trpc/comment.create').send({
      organizationSlug: slug,
      taskId,
      body: 'First comment',
    });
    expect(first.status).toBe(200);

    const second = await member.agent.post('/trpc/comment.create').send({
      organizationSlug: slug,
      taskId,
      body: 'Second comment',
    });
    expect(second.status).toBe(200);

    const list = await member.agent.get(
      `/trpc/comment.listByTask?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug, taskId }))}`,
    );
    expect(list.status).toBe(200);
    expect(list.body.result.data.map((comment: { body: string }) => comment.body)).toEqual([
      'First comment',
      'Second comment',
    ]);
    expect(list.body.result.data[0].author.name).toBe('Member User');
  });

  it('hides comments from members who cannot see the project', async () => {
    const { owner, outsider, slug, taskId } = await setupProject();
    await owner.agent.post('/trpc/comment.create').send({
      organizationSlug: slug,
      taskId,
      body: 'Private note',
    });

    const list = await outsider.agent.get(
      `/trpc/comment.listByTask?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug, taskId }))}`,
    );
    expect(list.status).toBe(404);

    const create = await outsider.agent.post('/trpc/comment.create').send({
      organizationSlug: slug,
      taskId,
      body: 'Should fail',
    });
    expect(create.status).toBe(404);
  });

  it('lets authors edit their own comments and blocks other members', async () => {
    const { owner, member, slug, taskId } = await setupProject();
    const created = await member.agent.post('/trpc/comment.create').send({
      organizationSlug: slug,
      taskId,
      body: 'Original',
    });
    const commentId = created.body.result.data.id as string;

    const edited = await member.agent.post('/trpc/comment.update').send({
      organizationSlug: slug,
      commentId,
      body: 'Updated',
    });
    expect(edited.status).toBe(200);
    expect(edited.body.result.data.body).toBe('Updated');
    expect(edited.body.result.data.isEdited).toBe(true);

    const ownerEdit = await owner.agent.post('/trpc/comment.update').send({
      organizationSlug: slug,
      commentId,
      body: 'Owner edit',
    });
    expect(ownerEdit.status).toBe(403);
  });

  it('lets authors and admins delete comments', async () => {
    const { admin, member, slug, taskId } = await setupProject();
    const own = await member.agent.post('/trpc/comment.create').send({
      organizationSlug: slug,
      taskId,
      body: 'Mine',
    });
    const other = await member.agent.post('/trpc/comment.create').send({
      organizationSlug: slug,
      taskId,
      body: 'Also mine',
    });

    const deletedOwn = await member.agent.post('/trpc/comment.delete').send({
      organizationSlug: slug,
      commentId: own.body.result.data.id,
    });
    expect(deletedOwn.status).toBe(200);

    const adminDelete = await admin.agent.post('/trpc/comment.delete').send({
      organizationSlug: slug,
      commentId: other.body.result.data.id,
    });
    expect(adminDelete.status).toBe(200);
  });

  it('keeps archived project comments readable and rejects writes', async () => {
    const { owner, member, slug, projectId, taskId } = await setupProject();
    const created = await member.agent.post('/trpc/comment.create').send({
      organizationSlug: slug,
      taskId,
      body: 'Before archive',
    });
    const commentId = created.body.result.data.id as string;

    await owner.agent.post('/trpc/project.archive').send({
      organizationSlug: slug,
      projectId,
    });

    const list = await member.agent.get(
      `/trpc/comment.listByTask?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug, taskId }))}`,
    );
    expect(list.status).toBe(200);
    expect(list.body.result.data).toHaveLength(1);

    const create = await member.agent.post('/trpc/comment.create').send({
      organizationSlug: slug,
      taskId,
      body: 'After archive',
    });
    expect(create.status).toBe(400);

    const update = await member.agent.post('/trpc/comment.update').send({
      organizationSlug: slug,
      commentId,
      body: 'Nope',
    });
    expect(update.status).toBe(400);

    const remove = await owner.agent.post('/trpc/comment.delete').send({
      organizationSlug: slug,
      commentId,
    });
    expect(remove.status).toBe(400);
  });
});
