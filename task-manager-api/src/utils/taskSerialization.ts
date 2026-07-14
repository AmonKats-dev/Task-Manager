import { Task } from '@prisma/client';

export interface TaskDTO {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  status: Task['status'];
  priority: Task['priority'];
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Converts a Task (with Date fields) into a JSON-safe DTO (ISO date strings). */
export function serializeTask(task: Task): TaskDTO {
  return {
    id: task.id,
    userId: task.userId,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate ? task.dueDate.toISOString() : null,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}

/** Inverse of serializeTask — reconstructs Date fields from ISO strings. */
export function deserializeTask(dto: TaskDTO): Task {
  return {
    id: dto.id,
    userId: dto.userId,
    title: dto.title,
    description: dto.description,
    status: dto.status,
    priority: dto.priority,
    dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
    createdAt: new Date(dto.createdAt),
    updatedAt: new Date(dto.updatedAt),
  } as Task;
}
