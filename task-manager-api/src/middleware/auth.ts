import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { UnauthorizedError } from '../utils/errors';

/**
 * SECURITY-08: deny-by-default. Validates the JWT server-side on every request
 * (signature, expiration) and attaches the authenticated user id to the request.
 */
export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing or invalid authorization header');
  }

  const token = header.slice('Bearer '.length);

  try {
    const payload = jwt.verify(token, env.jwtSecret) as { sub: string };
    req.user = { id: payload.sub };
    next();
  } catch {
    throw new UnauthorizedError('Invalid or expired token');
  }
}
