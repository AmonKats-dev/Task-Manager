import { Task, TaskPriority, TaskStatus } from '@prisma/client';
import { prisma } from '../config/prismaClient';

export interface CreateTaskInput {
  userId: string;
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

export interface ListTasksOptions {
  status?: TaskStatus;
  priority?: TaskPriority;
  sortBy?: 'dueDate' | 'priority';
  sortDir?: 'asc' | 'desc';
  limit: number;
  offset: number;
}

export interface ListTasksResult {
  tasks: Task[];
  total: number;
}

export const taskRepository = {
  async create(input: CreateTaskInput): Promise<Task> {
    return prisma.task.create({ data: input });
  },

  async findById(id: string): Promise<Task | null> {
    return prisma.task.findUnique({ where: { id } });
  },

  async findManyByUser(userId: string, options: ListTasksOptions): Promise<ListTasksResult> {
    const where = {
      userId,
      ...(options.status ? { status: options.status } : {}),
      ...(options.priority ? { priority: options.priority } : {}),
    };

    const orderBy = options.sortBy
      ? { [options.sortBy]: options.sortDir ?? 'asc' }
      : { createdAt: 'desc' as const };

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        orderBy,
        take: options.limit,
        skip: options.offset,
      }),
      prisma.task.count({ where }),
    ]);

    return { tasks, total };
  },

  async update(id: string, input: UpdateTaskInput): Promise<Task> {
    return prisma.task.update({ where: { id }, data: input });
  },

  async delete(id: string): Promise<void> {
    await prisma.task.delete({ where: { id } });
  },
};
