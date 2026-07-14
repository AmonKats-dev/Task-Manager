import { User } from '@prisma/client';
import { prisma } from '../config/prismaClient';

export interface CreateUserInput {
  email: string;
  passwordHash: string;
}

export const userRepository = {
  async create(input: CreateUserInput): Promise<User> {
    return prisma.user.create({ data: input });
  },

  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  },

  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } });
  },
};
