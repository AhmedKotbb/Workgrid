import { loadEnv } from './config/env';
import { createApp } from './app';
import { invitationExpiryJob } from './jobs/invitation-expiry.job';

const env = loadEnv();
const app = createApp();

invitationExpiryJob.start();

app.listen(env.API_PORT, () => {
  console.log(`Workgrid API listening on http://localhost:${env.API_PORT}`);
});
