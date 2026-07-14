import { NextFunction, Request, Response } from 'express';
import { prisma } from '../config/prismaClient';
import { NotFoundError } from '../utils/errors';

/**
 * BR-7 / SECURITY-08: object-level authorization for any route referencing a Task by :id.
 * A task that exists but belongs to another user is treated identically to a missing
 * task (404), so existence is never confirmed to a non-owner.
 */
export async function taskOwnershipGuard(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const taskId = req.params.id;
  const task = await prisma.task.findUnique({ where: { id: taskId } });

  if (!task || task.userId !== req.user?.id) {
    throw new NotFoundError('Task not found');
  }

  next();
}
