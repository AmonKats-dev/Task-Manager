import { Request, Response } from 'express';
import { authService } from '../services/authService';

export const authController = {
  async register(req: Request, res: Response): Promise<void> {
    const user = await authService.register(req.body);
    res.status(201).json({ data: user });
  },

  async login(req: Request, res: Response): Promise<void> {
    const result = await authService.login(req.body);
    res.status(200).json({ data: result });
  },

  /**
   * FR-1.3: JWT is stateless by design (see nfr-design-patterns.md), so the server
   * cannot revoke the token itself. Invalidation is client-side (discard the token);
   * this endpoint exists for API-contract completeness and to log the logout event.
   */
  async logout(req: Request, res: Response): Promise<void> {
    req.log?.info({ userId: req.user?.id }, 'User logged out');
    res.status(200).json({ data: { message: 'Logged out' } });
  },
};
