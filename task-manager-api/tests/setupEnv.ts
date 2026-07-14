process.env.DATABASE_URL ??= 'postgresql://test:test@localhost:5432/test?schema=public';
process.env.JWT_SECRET ??= 'test-secret-for-jest';
process.env.JWT_EXPIRES_IN ??= '1h';
process.env.PORT ??= '3000';
process.env.NODE_ENV ??= 'test';
