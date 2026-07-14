import express, { Express } from 'express';
import { authRoutes } from './routes/authRoutes';
import { taskRoutes } from './routes/taskRoutes';
import { healthRoutes } from './routes/healthRoutes';
import { requestLogger } from './middleware/requestLogger';
import { generalRateLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';

export function createApp(): Express {
  const app = express();

  app.use(express.json({ limit: '100kb' }));
  app.use(requestLogger);
  app.use(generalRateLimiter);

  app.use('/health', healthRoutes);
  app.use('/auth', authRoutes);
  app.use('/tasks', taskRoutes);

  // Global error handler must be registered last (SECURITY-09/15).
  app.use(errorHandler);

  return app;
}
