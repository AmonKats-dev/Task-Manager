import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { authService } from '../../../src/services/authService';
import { userRepository } from '../../../src/repositories/userRepository';
import { ConflictError, UnauthorizedError } from '../../../src/utils/errors';

jest.mock('../../../src/repositories/userRepository');
jest.mock('bcrypt');
jest.mock('jsonwebtoken');

const mockedUserRepository = userRepository as jest.Mocked<typeof userRepository>;
const mockedBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;
const mockedJwt = jwt as jest.Mocked<typeof jwt>;

describe('authService.register', () => {
  it('creates a new user when the email is not taken', async () => {
    mockedUserRepository.findByEmail.mockResolvedValue(null);
    mockedBcrypt.hash.mockResolvedValue('hashed-password' as never);
    mockedUserRepository.create.mockResolvedValue({
      id: 'user-1',
      email: 'a@example.com',
      passwordHash: 'hashed-password',
      createdAt: new Date('2026-01-01'),
      updatedAt: new Date('2026-01-01'),
    });

    const result = await authService.register({ email: 'a@example.com', password: 'password123' });

    expect(result).toEqual({
      id: 'user-1',
      email: 'a@example.com',
      createdAt: new Date('2026-01-01'),
      updatedAt: new Date('2026-01-01'),
    });
    expect(result).not.toHaveProperty('passwordHash');
  });

  it('rejects registration with a generic conflict error when the email is already taken (BR-1)', async () => {
    mockedUserRepository.findByEmail.mockResolvedValue({
      id: 'existing',
      email: 'a@example.com',
      passwordHash: 'x',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await expect(
      authService.register({ email: 'a@example.com', password: 'password123' }),
    ).rejects.toThrow(ConflictError);
  });
});

describe('authService.login', () => {
  it('returns a token and public user on successful login', async () => {
    mockedUserRepository.findByEmail.mockResolvedValue({
      id: 'user-1',
      email: 'a@example.com',
      passwordHash: 'hashed-password',
      createdAt: new Date('2026-01-01'),
      updatedAt: new Date('2026-01-01'),
    });
    mockedBcrypt.compare.mockResolvedValue(true as never);
    mockedJwt.sign.mockReturnValue('signed-token' as never);

    const result = await authService.login({ email: 'a@example.com', password: 'password123' });

    expect(result.token).toBe('signed-token');
    expect(result.user).not.toHaveProperty('passwordHash');
  });

  it('rejects with a generic error when the email does not exist (no user enumeration)', async () => {
    mockedUserRepository.findByEmail.mockResolvedValue(null);

    await expect(
      authService.login({ email: 'nobody@example.com', password: 'password123' }),
    ).rejects.toThrow(UnauthorizedError);
  });

  it('rejects with the same generic error when the password is wrong', async () => {
    mockedUserRepository.findByEmail.mockResolvedValue({
      id: 'user-1',
      email: 'a@example.com',
      passwordHash: 'hashed-password',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    mockedBcrypt.compare.mockResolvedValue(false as never);

    await expect(
      authService.login({ email: 'a@example.com', password: 'wrong-password' }),
    ).rejects.toThrow(UnauthorizedError);
  });
});
