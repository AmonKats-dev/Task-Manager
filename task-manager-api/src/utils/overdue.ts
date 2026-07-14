import { TaskStatus } from '@prisma/client';

/**
 * BR-8: a task is overdue when its due date is in the past and it isn't complete.
 * Pure function — deterministic for fixed inputs (PBT-03 invariant candidate).
 */
export function isOverdue(dueDate: Date | null, status: TaskStatus, now: Date): boolean {
  if (!dueDate) {
    return false;
  }
  return dueDate.getTime() < now.getTime() && status !== 'complete';
}
