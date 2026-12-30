import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { resetAuthData } from './auth-test-utils';
import { createOrganization, registerVerifiedUser } from './org-test-utils';

describe('teams', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetAuthData();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  async function setupOrg() {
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

    return { owner, admin, member, outsider, organizationId, slug };
  }

  it('lets owner and admin create teams and rejects members', async () => {
    const { owner, admin, member, slug } = await setupOrg();

    const ownerTeam = await owner.agent.post('/trpc/team.create').send({
      organizationSlug: slug,
      name: 'Engineering',
      description: 'Builds the product',
    });
    expect(ownerTeam.status).toBe(200);
    expect(ownerTeam.body.result.data.name).toBe('Engineering');

    const adminTeam = await admin.agent.post('/trpc/team.create').send({
      organizationSlug: slug,
      name: 'Design',
    });
    expect(adminTeam.status).toBe(200);

    const memberCreate = await member.agent.post('/trpc/team.create').send({
      organizationSlug: slug,
      name: 'Support',
    });
    expect(memberCreate.status).toBe(403);

    const duplicate = await admin.agent.post('/trpc/team.create').send({
      organizationSlug: slug,
      name: 'Engineering',
    });
    expect(duplicate.status).toBe(409);
  });

  it('lets members list only teams they belong to and hides other teams', async () => {
    const { owner, member, slug } = await setupOrg();
    const engineering = await owner.agent.post('/trpc/team.create').send({
      organizationSlug: slug,
      name: 'Engineering',
    });
    const design = await owner.agent.post('/trpc/team.create').send({
      organizationSlug: slug,
      name: 'Design',
    });
    const engineeringId = engineering.body.result.data.id as string;
    const designId = design.body.result.data.id as string;

    await owner.agent.post('/trpc/team.addMember').send({
      organizationSlug: slug,
      teamId: engineeringId,
      userId: member.user.id,
    });

    const ownerList = await owner.agent.get(
      `/trpc/team.list?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    expect(ownerList.body.result.data).toHaveLength(2);

    const memberList = await member.agent.get(
      `/trpc/team.list?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    expect(memberList.body.result.data).toHaveLength(1);
    expect(memberList.body.result.data[0].id).toBe(engineeringId);

    const hidden = await member.agent.get(
      `/trpc/team.get?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug, teamId: designId }))}`,
    );
    expect(hidden.status).toBe(404);

    const visible = await member.agent.get(
      `/trpc/team.get?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug, teamId: engineeringId }))}`,
    );
    expect(visible.status).toBe(200);
    expect(visible.body.result.data.members).toHaveLength(1);
  });

  it('adds only organization members and rejects duplicate team members', async () => {
    const { owner, member, outsider, slug } = await setupOrg();
    const team = await owner.agent.post('/trpc/team.create').send({
      organizationSlug: slug,
      name: 'Engineering',
    });
    const teamId = team.body.result.data.id as string;

    const outsiderAdd = await owner.agent.post('/trpc/team.addMember').send({
      organizationSlug: slug,
      teamId,
      userId: outsider.user.id,
    });
    expect(outsiderAdd.status).toBe(400);

    const added = await owner.agent.post('/trpc/team.addMember').send({
      organizationSlug: slug,
      teamId,
      userId: member.user.id,
    });
    expect(added.status).toBe(200);

    const duplicate = await owner.agent.post('/trpc/team.addMember').send({
      organizationSlug: slug,
      teamId,
      userId: member.user.id,
    });
    expect(duplicate.status).toBe(409);

    const memberManage = await member.agent.post('/trpc/team.addMember').send({
      organizationSlug: slug,
      teamId,
      userId: member.user.id,
    });
    expect(memberManage.status).toBe(403);
  });

  it('updates and deletes teams without deleting projects', async () => {
    const { owner, member, slug } = await setupOrg();
    const team = await owner.agent.post('/trpc/team.create').send({
      organizationSlug: slug,
      name: 'Engineering',
    });
    const teamId = team.body.result.data.id as string;
    const project = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Website',
    });
    const projectId = project.body.result.data.id as string;

    const memberUpdate = await member.agent.post('/trpc/team.update').send({
      organizationSlug: slug,
      teamId,
      name: 'Platform',
    });
    expect(memberUpdate.status).toBe(403);

    const updated = await owner.agent.post('/trpc/team.update').send({
      organizationSlug: slug,
      teamId,
      name: 'Platform',
      description: 'Core platform',
    });
    expect(updated.status).toBe(200);
    expect(updated.body.result.data.name).toBe('Platform');

    await owner.agent.post('/trpc/team.addMember').send({
      organizationSlug: slug,
      teamId,
      userId: member.user.id,
    });
    await owner.agent.post('/trpc/team.assignToProject').send({
      organizationSlug: slug,
      projectId,
      teamId,
    });

    const deleted = await owner.agent.post('/trpc/team.delete').send({
      organizationSlug: slug,
      teamId,
    });
    expect(deleted.status).toBe(200);

    const remainingProject = await prisma.project.findUnique({ where: { id: projectId } });
    expect(remainingProject).toBeTruthy();
    const remainingMember = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: member.user.id } },
    });
    expect(remainingMember).toBeTruthy();
  });

  it('hides a team from another organization', async () => {
    const { owner, slug } = await setupOrg();
    const otherOwner = await registerVerifiedUser(app, {
      name: 'Other Owner',
      email: 'other@example.com',
    });
    const otherOrg = await createOrganization(otherOwner.agent, 'Other Org');
    const otherSlug = otherOrg.body.result.data.slug as string;

    const team = await owner.agent.post('/trpc/team.create').send({
      organizationSlug: slug,
      name: 'Engineering',
    });
    const teamId = team.body.result.data.id as string;

    const crossTenant = await otherOwner.agent.get(
      `/trpc/team.get?input=${encodeURIComponent(JSON.stringify({ organizationSlug: otherSlug, teamId }))}`,
    );
    expect(crossTenant.status).toBe(404);
  });

  it('assigns current team members to a project and keeps them after unassign', async () => {
    const { owner, member, slug } = await setupOrg();
    const secondMember = await registerVerifiedUser(app, {
      name: 'Second Member',
      email: 'second@example.com',
    });
    const created = await owner.agent.get(
      `/trpc/organization.get?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug }))}`,
    );
    await prisma.organizationMember.create({
      data: {
        organizationId: created.body.result.data.id,
        userId: secondMember.user.id,
        role: 'member',
      },
    });

    const team = await owner.agent.post('/trpc/team.create').send({
      organizationSlug: slug,
      name: 'Engineering',
    });
    const teamId = team.body.result.data.id as string;
    await owner.agent.post('/trpc/team.addMember').send({
      organizationSlug: slug,
      teamId,
      userId: member.user.id,
    });
    await owner.agent.post('/trpc/team.addMember').send({
      organizationSlug: slug,
      teamId,
      userId: secondMember.user.id,
    });

    const project = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Website',
    });
    const projectId = project.body.result.data.id as string;

    const emptyTeams = await owner.agent.get(
      `/trpc/team.listForProject?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug, projectId }))}`,
    );
    expect(emptyTeams.body.result.data).toHaveLength(0);

    const assigned = await owner.agent.post('/trpc/team.assignToProject').send({
      organizationSlug: slug,
      projectId,
      teamId,
    });
    expect(assigned.status).toBe(200);

    const members = await owner.agent.get(
      `/trpc/project.listMembers?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug, projectId }))}`,
    );
    const memberIds = members.body.result.data.map((item: { userId: string }) => item.userId);
    expect(memberIds).toEqual(expect.arrayContaining([member.user.id, secondMember.user.id]));

    const memberAssign = await member.agent.post('/trpc/team.assignToProject').send({
      organizationSlug: slug,
      projectId,
      teamId,
    });
    expect(memberAssign.status).toBe(403);

    const unassigned = await owner.agent.post('/trpc/team.unassignFromProject').send({
      organizationSlug: slug,
      projectId,
      teamId,
    });
    expect(unassigned.status).toBe(200);

    const teamsAfter = await owner.agent.get(
      `/trpc/team.listForProject?input=${encodeURIComponent(JSON.stringify({ organizationSlug: slug, projectId }))}`,
    );
    expect(teamsAfter.body.result.data).toHaveLength(0);

    const membersAfter = await prisma.projectMember.findMany({ where: { projectId } });
    const remainingIds = membersAfter.map((item) => item.userId);
    expect(remainingIds).toEqual(expect.arrayContaining([member.user.id, secondMember.user.id]));
  });

  it('rejects team assignment on archived projects and removes team membership when a user leaves', async () => {
    const { owner, member, slug } = await setupOrg();
    const team = await owner.agent.post('/trpc/team.create').send({
      organizationSlug: slug,
      name: 'Engineering',
    });
    const teamId = team.body.result.data.id as string;
    await owner.agent.post('/trpc/team.addMember').send({
      organizationSlug: slug,
      teamId,
      userId: member.user.id,
    });
    const project = await owner.agent.post('/trpc/project.create').send({
      organizationSlug: slug,
      name: 'Website',
    });
    const projectId = project.body.result.data.id as string;

    await owner.agent.post('/trpc/project.archive').send({
      organizationSlug: slug,
      projectId,
    });

    const archivedAssign = await owner.agent.post('/trpc/team.assignToProject').send({
      organizationSlug: slug,
      projectId,
      teamId,
    });
    expect(archivedAssign.status).toBe(400);

    const leave = await member.agent.post('/trpc/organization.leave').send({
      organizationSlug: slug,
    });
    expect(leave.status).toBe(200);
    const remaining = await prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId, userId: member.user.id } },
    });
    expect(remaining).toBeNull();
  });
});
