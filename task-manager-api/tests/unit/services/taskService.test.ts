import { taskService } from '../../../src/services/taskService';
import { taskRepository } from '../../../src/repositories/taskRepository';
import { NotFoundError } from '../../../src/utils/errors';

jest.mock('../../../src/repositories/taskRepository');

const mockedTaskRepository = taskRepository as jest.Mocked<typeof taskRepository>;

const baseTask = {
  id: 'task-1',
  userId: 'user-1',
  title: 'Write tests',
  description: null,
  status: 'pending' as const,
  priority: 'medium' as const,
  dueDate: null,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

describe('taskService', () => {
  it('creates a task scoped to the requesting user', async () => {
    mockedTaskRepository.create.mockResolvedValue(baseTask);

    const result = await taskService.createTask('user-1', { title: 'Write tests' });

    expect(mockedTaskRepository.create).toHaveBeenCalledWith({
      userId: 'user-1',
      title: 'Write tests',
    });
    expect(result).toMatchObject({ id: 'task-1', isOverdue: false });
  });

  it('returns a task when the requesting user owns it', async () => {
    mockedTaskRepository.findById.mockResolvedValue(baseTask);

    const result = await taskService.getTask('user-1', 'task-1');

    expect(result.id).toBe('task-1');
  });

  it('throws NotFoundError when the task does not exist (BR-7)', async () => {
    mockedTaskRepository.findById.mockResolvedValue(null);

    await expect(taskService.getTask('user-1', 'missing')).rejects.toThrow(NotFoundError);
  });

  it('throws NotFoundError when the task belongs to a different user (BR-7 — prevents IDOR)', async () => {
    mockedTaskRepository.findById.mockResolvedValue({ ...baseTask, userId: 'someone-else' });

    await expect(taskService.getTask('user-1', 'task-1')).rejects.toThrow(NotFoundError);
  });

  it('lists tasks with default pagination', async () => {
    mockedTaskRepository.findManyByUser.mockResolvedValue({ tasks: [baseTask], total: 1 });

    const result = await taskService.listTasks('user-1', {});

    expect(mockedTaskRepository.findManyByUser).toHaveBeenCalledWith('user-1', {
      status: undefined,
      priority: undefined,
      sortBy: undefined,
      sortDir: undefined,
      limit: 20,
      offset: 0,
    });
    expect(result).toMatchObject({ total: 1, limit: 20, offset: 0 });
  });

  it('caps the page size at the maximum limit', async () => {
    mockedTaskRepository.findManyByUser.mockResolvedValue({ tasks: [], total: 0 });

    await taskService.listTasks('user-1', { limit: 500 });

    expect(mockedTaskRepository.findManyByUser).toHaveBeenCalledWith(
      'user-1',
      expect.objectContaining({ limit: 100 }),
    );
  });

  it('updates a task only after verifying ownership', async () => {
    mockedTaskRepository.findById.mockResolvedValue(baseTask);
    mockedTaskRepository.update.mockResolvedValue({ ...baseTask, title: 'Updated' });

    const result = await taskService.updateTask('user-1', 'task-1', { title: 'Updated' });

    expect(result.title).toBe('Updated');
  });

  it('rejects updates to a task owned by another user', async () => {
    mockedTaskRepository.findById.mockResolvedValue({ ...baseTask, userId: 'someone-else' });

    await expect(
      taskService.updateTask('user-1', 'task-1', { title: 'Hijacked' }),
    ).rejects.toThrow(NotFoundError);
    expect(mockedTaskRepository.update).not.toHaveBeenCalled();
  });

  it('deletes a task only after verifying ownership', async () => {
    mockedTaskRepository.findById.mockResolvedValue(baseTask);
    mockedTaskRepository.delete.mockResolvedValue(undefined);

    await taskService.deleteTask('user-1', 'task-1');

    expect(mockedTaskRepository.delete).toHaveBeenCalledWith('task-1');
  });

  it('rejects deletion of a task owned by another user', async () => {
    mockedTaskRepository.findById.mockResolvedValue({ ...baseTask, userId: 'someone-else' });

    await expect(taskService.deleteTask('user-1', 'task-1')).rejects.toThrow(NotFoundError);
    expect(mockedTaskRepository.delete).not.toHaveBeenCalled();
  });

  it('marks a task overdue only when the due date has passed and status is not complete', async () => {
    const now = new Date('2026-06-01T00:00:00Z');
    mockedTaskRepository.findById.mockResolvedValue({
      ...baseTask,
      dueDate: new Date('2026-01-01T00:00:00Z'),
      status: 'pending',
    });

    const result = await taskService.getTask('user-1', 'task-1');

    expect(result.isOverdue).toBe(true);
    void now;
  });

  it('does not mark a completed task overdue even if the due date has passed', async () => {
    mockedTaskRepository.findById.mockResolvedValue({
      ...baseTask,
      dueDate: new Date('2020-01-01T00:00:00Z'),
      status: 'complete',
    });

    const result = await taskService.getTask('user-1', 'task-1');

    expect(result.isOverdue).toBe(false);
  });
});
