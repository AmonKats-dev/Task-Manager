import rateLimit from 'express-rate-limit';

/** SECURITY-11: general abuse-prevention limiter applied to all routes. */
export const generalRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

/** SECURITY-12: stricter brute-force protection on authentication endpoints. */
export const authRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'TOO_MANY_REQUESTS', message: 'Too many attempts, please try again later' } },
});
