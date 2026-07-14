import { Router } from 'express';
import { taskController } from '../controllers/taskController';
import { authMiddleware } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { taskOwnershipGuard } from '../middleware/ownershipGuard';
import { validateBody, validateQuery } from '../middleware/validate';
import { createTaskSchema, listTasksQuerySchema, updateTaskSchema } from '../validation/taskSchemas';

export const taskRoutes = Router();

// SECURITY-08: deny-by-default — every task route requires authentication.
taskRoutes.use(authMiddleware);

taskRoutes.post('/', validateBody(createTaskSchema), asyncHandler(taskController.create));

taskRoutes.get('/', validateQuery(listTasksQuerySchema), asyncHandler(taskController.list));

taskRoutes.get('/:id', asyncHandler(taskOwnershipGuard), asyncHandler(taskController.get));

taskRoutes.patch(
  '/:id',
  asyncHandler(taskOwnershipGuard),
  validateBody(updateTaskSchema),
  asyncHandler(taskController.update),
);

taskRoutes.delete('/:id', asyncHandler(taskOwnershipGuard), asyncHandler(taskController.remove));
