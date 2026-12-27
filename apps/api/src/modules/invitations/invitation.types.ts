import type { InvitationRole, InvitationStatus } from '../../generated/prisma/client';

export type InvitationDto = {
  id: string;
  organizationId: string;
  email: string;
  role: InvitationRole;
  status: InvitationStatus;
  expiresAt: Date;
  lastSentAt: Date;
  createdAt: Date;
};
