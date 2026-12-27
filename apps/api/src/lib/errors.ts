import { TRPCError } from '@trpc/server';

export class AppError extends Error {
  constructor(
    message: string,
    readonly code: TRPCError['code'],
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function toTrpcError(error: unknown): TRPCError {
  if (error instanceof TRPCError) {
    return error;
  }

  if (error instanceof AppError) {
    return new TRPCError({
      code: error.code,
      message: error.message,
    });
  }

  return new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Something went wrong',
  });
}
