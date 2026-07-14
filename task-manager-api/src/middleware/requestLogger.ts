import pino from 'pino';
import pinoHttp from 'pino-http';
import { randomUUID } from 'crypto';
import { env } from '../config/env';

export const logger = pino({ level: env.nodeEnv === 'production' ? 'info' : 'debug' });

/**
 * SECURITY-03: structured logging with a correlation/request ID on every request.
 * Redacts sensitive fields so passwords/tokens never reach the log output.
 */
export const requestLogger = pinoHttp({
  logger,
  genReqId: (req) => (req.headers['x-request-id'] as string) || randomUUID(),
  redact: {
    paths: [
      'req.headers.authorization',
      'req.body.password',
      'req.body.passwordHash',
      'res.headers["set-cookie"]',
    ],
    censor: '[REDACTED]',
  },
});
