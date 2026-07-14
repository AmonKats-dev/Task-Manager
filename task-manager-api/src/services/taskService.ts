import { Task, TaskPriority, TaskStatus } from '@prisma/client';
import { taskRepository } from '../repositories/taskRepository';
import { NotFoundError } from '../utils/errors';
import { isOverdue } from '../utils/overdue';

export interface TaskResponse extends Task {
  isOverdue: boolean;
}

export interface CreateTaskInput {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: Date | null;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: Date | null;
}

export interface ListTasksInput {
  status?: TaskStatus;
  priority?: TaskPriority;
  sortBy?: 'dueDate' | 'priority';
  sortDir?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export interface ListTasksResponse {
  tasks: TaskResponse[];
  total: number;
  limit: number;
  offset: number;
}

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function toTaskResponse(task: Task, now: Date = new Date()): TaskResponse {
  return { ...task, isOverdue: isOverdue(task.dueDate, task.status, now) };
}

/** BR-7: verifies ownership before any read/update/delete; not-owned or missing tasks are indistinguishable (404). */
async function getOwnedTaskOrThrow(userId: string, taskId: string): Promise<Task> {
  const task = await taskRepository.findById(taskId);
  if (!task || task.userId !== userId) {
    throw new NotFoundError('Task not found');
  }
  return task;
}

export const taskService = {
  async createTask(userId: string, input: CreateTaskInput): Promise<TaskResponse> {
    const task = await taskRepository.create({ userId, ...input });
    return toTaskResponse(task);
  },

  async getTask(userId: string, taskId: string): Promise<TaskResponse> {
    const task = await getOwnedTaskOrThrow(userId, taskId);
    return toTaskResponse(task);
  },

  async listTasks(userId: string, input: ListTasksInput): Promise<ListTasksResponse> {
    const limit = Math.min(input.limit ?? DEFAULT_LIMIT, MAX_LIMIT);
    const offset = input.offset ?? 0;

    const { tasks, total } = await taskRepository.findManyByUser(userId, {
      status: input.status,
      priority: input.priority,
      sortBy: input.sortBy,
      sortDir: input.sortDir,
      limit,
      offset,
    });

    return { tasks: tasks.map((task) => toTaskResponse(task)), total, limit, offset };
  },

  async updateTask(userId: string, taskId: string, input: UpdateTaskInput): Promise<TaskResponse> {
    await getOwnedTaskOrThrow(userId, taskId);
    const updated = await taskRepository.update(taskId, input);
    return toTaskResponse(updated);
  },

  async deleteTask(userId: string, taskId: string): Promise<void> {
    await getOwnedTaskOrThrow(userId, taskId);
    await taskRepository.delete(taskId);
  },
};
