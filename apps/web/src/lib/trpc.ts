import { createTRPCReact } from '@trpc/react-query';
import type { AppRouter } from '@workgrid/api';

export const trpc = createTRPCReact<AppRouter>();

export function getApiUrl() {
  return import.meta.env.VITE_API_URL ?? 'http://localhost:3000';
}
