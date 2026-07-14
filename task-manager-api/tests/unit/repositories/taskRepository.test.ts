import { taskRepository } from '../../../src/repositories/taskRepository';
import { prisma } from '../../../src/config/prismaClient';

jest.mock('../../../src/config/prismaClient', () => ({
  prisma: {
    task: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

const mockedPrisma = prisma as unknown as {
  task: {
    create: jest.Mock;
    findUnique: jest.Mock;
    findMany: jest.Mock;
    count: jest.Mock;
    update: jest.Mock;
    delete: jest.Mock;
  };
};

describe('taskRepository', () => {
  it('creates a task with the given input', async () => {
    const input = { userId: 'user-1', title: 'Write tests' };
    mockedPrisma.task.create.mockResolvedValue({ id: 'task-1', ...input });

    const result = await taskRepository.create(input);

    expect(mockedPrisma.task.create).toHaveBeenCalledWith({ data: input });
    expect(result).toMatchObject({ id: 'task-1', title: 'Write tests' });
  });

  it('finds a task by id', async () => {
    mockedPrisma.task.findUnique.mockResolvedValue({ id: 'task-1' });

    const result = await taskRepository.findById('task-1');

    expect(mockedPrisma.task.findUnique).toHaveBeenCalledWith({ where: { id: 'task-1' } });
    expect(result).toEqual({ id: 'task-1' });
  });

  it('returns null when a task is not found', async () => {
    mockedPrisma.task.findUnique.mockResolvedValue(null);

    const result = await taskRepository.findById('missing');

    expect(result).toBeNull();
  });

  it('lists tasks scoped to the given user with filters and pagination', async () => {
    mockedPrisma.task.findMany.mockResolvedValue([{ id: 'task-1' }]);
    mockedPrisma.task.count.mockResolvedValue(1);

    const result = await taskRepository.findManyByUser('user-1', {
      status: 'pending',
      priority: 'high',
      sortBy: 'dueDate',
      sortDir: 'asc',
      limit: 20,
      offset: 0,
    });

    expect(mockedPrisma.task.findMany).toHaveBeenCalledWith({
      where: { userId: 'user-1', status: 'pending', priority: 'high' },
      orderBy: { dueDate: 'asc' },
      take: 20,
      skip: 0,
    });
    expect(result).toEqual({ tasks: [{ id: 'task-1' }], total: 1 });
  });

  it('updates a task by id', async () => {
    mockedPrisma.task.update.mockResolvedValue({ id: 'task-1', title: 'Updated' });

    const result = await taskRepository.update('task-1', { title: 'Updated' });

    expect(mockedPrisma.task.update).toHaveBeenCalledWith({
      where: { id: 'task-1' },
      data: { title: 'Updated' },
    });
    expect(result).toMatchObject({ title: 'Updated' });
  });

  it('deletes a task by id', async () => {
    mockedPrisma.task.delete.mockResolvedValue({});

    await taskRepository.delete('task-1');

    expect(mockedPrisma.task.delete).toHaveBeenCalledWith({ where: { id: 'task-1' } });
  });
});
