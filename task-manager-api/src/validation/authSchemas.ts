import { z } from 'zod';

/** BR-2: minimum 8 characters (SECURITY-12). BR-3: email max 255 chars. */
export const registerSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).max(200),
});

export const loginSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(1).max(200),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
