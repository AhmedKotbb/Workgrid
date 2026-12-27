import cron from 'node-cron';
import { invitationService } from '../modules/invitations/invitation.container';

export class InvitationExpiryJob {
  start() {
    cron.schedule('*/15 * * * *', async () => {
      await invitationService.expireOverdue();
    });
  }
}

export const invitationExpiryJob = new InvitationExpiryJob();
