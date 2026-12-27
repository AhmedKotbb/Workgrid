import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

describe('health checks', () => {
  const app = createApp();

  it('returns success from GET /health', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('returns success from the public health.ping procedure', async () => {
    const response = await request(app).get('/trpc/health.ping');

    expect(response.status).toBe(200);
    expect(response.body.result.data).toEqual({ status: 'ok' });
  });
});
