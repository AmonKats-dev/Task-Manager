import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/errors';
import { logger } from './requestLogger';

/**
 * SECURITY-09/15: fail-safe default. Every error funnels through here and is
 * converted to the standard envelope (BR-10) with a generic message — internal
 * details (stack traces, DB errors) are logged server-side only, never returned to the client.
 */
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      req.log?.error({ err }, 'Unhandled application error');
    }
    res.status(err.statusCode).json({ error: { code: err.code, message: err.message } });
    return;
  }

  req.log?.error({ err }, 'Unhandled error');
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } });
}

/** Catches errors thrown inside async route handlers and forwards them to errorHandler. */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>,
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    fn(req, res, next).catch(next);
  };
}
