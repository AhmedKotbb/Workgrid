import { loadEnv } from './config/env';
import { createApp } from './app';

const env = loadEnv();
const app = createApp();

app.listen(env.API_PORT, () => {
  console.log(`Workgrid API listening on http://localhost:${env.API_PORT}`);
});
