import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../../src/app';
import { authService } from '../../src/services/authService';

jest.mock('../../src/services/authService');

const mockedAuthService = authService as jest.Mocked<typeof authService>;
const app = createApp();

describe('POST /auth/register', () => {
  it('returns 201 with the created user on success', async () => {
    mockedAuthService.register.mockResolvedValue({
      id: 'user-1',
      email: 'a@example.com',
      createdAt: new Date('2026-01-01'),
      updatedAt: new Date('2026-01-01'),
    });

    const response = await request(app)
      .post('/auth/register')
      .send({ email: 'a@example.com', password: 'password123' });

    expect(response.status).toBe(201);
    expect(response.body.data.email).toBe('a@example.com');
    expect(response.body.data).not.toHaveProperty('passwordHash');
  });

  it('returns 400 for an invalid email', async () => {
    const response = await request(app)
      .post('/auth/register')
      .send({ email: 'not-an-email', password: 'password123' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 400 for a password shorter than 8 characters (BR-2/SECURITY-12)', async () => {
    const response = await request(app)
      .post('/auth/register')
      .send({ email: 'a@example.com', password: 'short' });

    expect(response.status).toBe(400);
  });

  it('returns a generic 409 when the email is already registered (BR-1)', async () => {
    const { ConflictError } = jest.requireActual('../../src/utils/errors');
    mockedAuthService.register.mockRejectedValue(new ConflictError('Registration failed'));

    const response = await request(app)
      .post('/auth/register')
      .send({ email: 'a@example.com', password: 'password123' });

    expect(response.status).toBe(409);
    expect(response.body.error.message).toBe('Registration failed');
  });
});

describe('POST /auth/login', () => {
  it('returns a token on successful login', async () => {
    mockedAuthService.login.mockResolvedValue({
      token: 'signed-token',
      user: { id: 'user-1', email: 'a@example.com', createdAt: new Date(), updatedAt: new Date() },
    });

    const response = await request(app)
      .post('/auth/login')
      .send({ email: 'a@example.com', password: 'password123' });

    expect(response.status).toBe(200);
    expect(response.body.data.token).toBe('signed-token');
  });

  it('returns a generic 401 for invalid credentials', async () => {
    const { UnauthorizedError } = jest.requireActual('../../src/utils/errors');
    mockedAuthService.login.mockRejectedValue(new UnauthorizedError());

    const response = await request(app)
      .post('/auth/login')
      .send({ email: 'a@example.com', password: 'wrong-password' });

    expect(response.status).toBe(401);
    expect(response.body.error.message).toBe('Invalid credentials');
  });
});

describe('POST /auth/logout', () => {
  it('returns 200 when called with a valid token (FR-1.3 — stateless: client discards the token)', async () => {
    const token = jwt.sign({ sub: 'user-1' }, process.env.JWT_SECRET as string);

    const response = await request(app).post('/auth/logout').set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.message).toBe('Logged out');
  });

  it('returns 401 when called without a token', async () => {
    const response = await request(app).post('/auth/logout');

    expect(response.status).toBe(401);
  });
});
