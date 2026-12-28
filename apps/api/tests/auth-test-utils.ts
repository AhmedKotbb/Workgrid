import { prisma } from '../src/lib/prisma';

export async function resetAuthData() {
  await prisma.notification.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.taskLabel.deleteMany();
  await prisma.label.deleteMany();
  await prisma.task.deleteMany();
  await prisma.projectTeam.deleteMany();
  await prisma.teamMember.deleteMany();
  await prisma.team.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.organizationInvitation.deleteMany();
  await prisma.organizationMember.deleteMany();
  await prisma.organization.deleteMany();
  await prisma.emailVerificationToken.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
}

export async function getLatestMailpitMessage() {
  const listResponse = await fetch('http://localhost:8025/api/v1/messages');
  const list = (await listResponse.json()) as {
    messages: Array<{ ID: string; Subject: string }>;
  };
  const latest = list.messages[0];
  if (!latest) {
    return null;
  }

  const messageResponse = await fetch(`http://localhost:8025/api/v1/message/${latest.ID}`);
  return (await messageResponse.json()) as { Subject: string; Text: string };
}

export function extractToken(text: string) {
  const match = text.match(/token=([a-f0-9]+)/);
  return match?.[1] ?? null;
}

export function extractInvitationToken(text: string) {
  const match = text.match(/\/invitations\/([a-f0-9]+)/);
  return match?.[1] ?? null;
}
