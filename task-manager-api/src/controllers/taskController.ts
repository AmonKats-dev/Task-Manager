import { Request, Response } from 'express';
import { taskService } from '../services/taskService';
import { ListTasksQuery } from '../validation/taskSchemas';

export const taskController = {
  async create(req: Request, res: Response): Promise<void> {
    const task = await taskService.createTask(req.user!.id, req.body);
    res.status(201).json({ data: task });
  },

  async get(req: Request, res: Response): Promise<void> {
    const task = await taskService.getTask(req.user!.id, req.params.id);
    res.status(200).json({ data: task });
  },

  async list(req: Request, res: Response): Promise<void> {
    const query = req.validatedQuery as ListTasksQuery;
    const result = await taskService.listTasks(req.user!.id, query);
    res.status(200).json({ data: result.tasks, meta: { total: result.total, limit: result.limit, offset: result.offset } });
  },

  async update(req: Request, res: Response): Promise<void> {
    const task = await taskService.updateTask(req.user!.id, req.params.id, req.body);
    res.status(200).json({ data: task });
  },

  async remove(req: Request, res: Response): Promise<void> {
    await taskService.deleteTask(req.user!.id, req.params.id);
    res.status(204).send();
  },
};
