import { Router } from 'express';
import { prisma } from '../config/prismaClient';
import { ServiceUnavailableError } from '../utils/errors';
import { asyncHandler } from '../middleware/errorHandler';

export const healthRoutes = Router();

healthRoutes.get(
  '/',
  asyncHandler(async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch {
      throw new ServiceUnavailableError('Database connection unavailable');
    }
    res.status(200).json({ data: { status: 'ok' } });
  }),
);
