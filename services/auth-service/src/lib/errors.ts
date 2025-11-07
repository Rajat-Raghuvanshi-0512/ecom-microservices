import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function errorHandler(
  error: FastifyError | AppError | Error,
  request: FastifyRequest,
  reply: FastifyReply,
) {
  // Handle custom AppError
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({
      error: {
        code: error.code || 'APPLICATION_ERROR',
        message: error.message,
      },
    });
  }

  // Handle Zod validation errors
  if (error instanceof ZodError) {
    const details = error.issues
      ? error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        }))
      : [];

    return reply.status(400).send({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details,
      },
    });
  }

  // Handle Fastify validation errors
  if ('validation' in error && error.validation) {
    return reply.status(400).send({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details: error.validation,
      },
    });
  }

  // Log unexpected errors in development
  if (process.env.NODE_ENV === 'development') {
    console.error('Unhandled error:', error);
  }

  // Default error
  const statusCode = 'statusCode' in error && typeof error.statusCode === 'number'
    ? error.statusCode
    : 500;
  const message =
    statusCode === 500
      ? 'Internal server error'
      : error.message || 'An error occurred';

  return reply.status(statusCode).send({
    error: {
      code: 'INTERNAL_ERROR',
      message,
    },
  });
}

