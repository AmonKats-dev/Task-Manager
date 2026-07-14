import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../../src/app';
import { taskService } from '../../src/services/taskService';
import { prisma } from '../../src/config/prismaClient';

jest.mock('../../src/services/taskService');
jest.mock('../../src/config/prismaClient', () => ({
  prisma: { task: { findUnique: jest.fn() }, $queryRaw: jest.fn() },
}));

const mockedTaskService = taskService as jest.Mocked<typeof taskService>;
const mockedPrisma = prisma as unknown as { task: { findUnique: jest.Mock } };

const app = createApp();
const USER_ID = 'user-1';
const token = jwt.sign({ sub: USER_ID }, process.env.JWT_SECRET as string);

const baseTask = {
  id: 'task-1',
  userId: USER_ID,
  title: 'Write tests',
  description: null,
  status: 'pending',
  priority: 'medium',
  dueDate: null,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
  isOverdue: false,
};

describe('Task routes — authentication (SECURITY-08)', () => {
  it('rejects requests with no auth header with 401', async () => {
    const response = await request(app).get('/tasks');
    expect(response.status).toBe(401);
  });

  it('rejects requests with an invalid token with 401', async () => {
    const response = await request(app).get('/tasks').set('Authorization', 'Bearer not-a-real-token');
    expect(response.status).toBe(401);
  });
});

describe('POST /tasks', () => {
  it('creates a task for the authenticated user', async () => {
    mockedTaskService.createTask.mockResolvedValue(baseTask as never);

    const response = await request(app)
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Write tests' });

    expect(response.status).toBe(201);
    expect(mockedTaskService.createTask).toHaveBeenCalledWith(USER_ID, { title: 'Write tests' });
  });

  it('returns 400 for a title that exceeds the length limit (BR-3)', async () => {
    const response = await request(app)
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'x'.repeat(201) });

    expect(response.status).toBe(400);
  });
});

describe('GET /tasks/:id — ownership (BR-7)', () => {
  it('returns 404 when the task does not exist', async () => {
    mockedPrisma.task.findUnique.mockResolvedValue(null);

    const response = await request(app).get('/tasks/missing').set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(404);
  });

  it('returns 404 when the task belongs to another user (prevents IDOR)', async () => {
    mockedPrisma.task.findUnique.mockResolvedValue({ ...baseTask, userId: 'someone-else' });

    const response = await request(app).get('/tasks/task-1').set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(404);
  });

  it('returns the task when the requesting user owns it', async () => {
    mockedPrisma.task.findUnique.mockResolvedValue(baseTask);
    mockedTaskService.getTask.mockResolvedValue(baseTask as never);

    const response = await request(app).get('/tasks/task-1').set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.id).toBe('task-1');
  });
});

describe('DELETE /tasks/:id', () => {
  it('returns 204 on successful deletion', async () => {
    mockedPrisma.task.findUnique.mockResolvedValue(baseTask);
    mockedTaskService.deleteTask.mockResolvedValue(undefined);

    const response = await request(app).delete('/tasks/task-1').set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(204);
  });
});
