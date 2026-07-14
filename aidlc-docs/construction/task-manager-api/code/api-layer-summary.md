# API Layer Summary — task-manager-api

## Middleware (in registration order — see logical-components.md)
- `src/middleware/requestLogger.ts` — Pino HTTP logging, correlation ID, redacts `authorization` header and `password` fields (SECURITY-03)
- `src/middleware/rateLimiter.ts` — `generalRateLimiter` (all routes) + `authRateLimiter` (stricter, `/auth/*` only) (SECURITY-11, SECURITY-12)
- `src/middleware/auth.ts` — JWT verification, attaches `req.user` (SECURITY-08)
- `src/middleware/validate.ts` — `validateBody`/`validateQuery` Zod wrappers (SECURITY-05)
- `src/middleware/ownershipGuard.ts` — `taskOwnershipGuard`, defense-in-depth alongside the service-layer ownership check in `taskService` (BR-7)
- `src/middleware/errorHandler.ts` — global error handler + `asyncHandler` wrapper for async route/middleware functions (SECURITY-09, SECURITY-15, BR-10)

## Validation Schemas
- `src/validation/authSchemas.ts` — register/login (email format, password min length)
- `src/validation/taskSchemas.ts` — create/update (title/description length, enum fields, coerced due date), list-query (filters, sort, pagination bounds — BR-9)

## Controllers & Routes
- `src/controllers/authController.ts`, `src/routes/authRoutes.ts` — `POST /auth/register`, `POST /auth/login` (public, rate-limited)
- `src/controllers/taskController.ts`, `src/routes/taskRoutes.ts` — `POST /tasks`, `GET /tasks`, `GET /tasks/:id`, `PATCH /tasks/:id`, `DELETE /tasks/:id` (all require auth; `:id` routes additionally pass through the ownership guard)
- `src/routes/healthRoutes.ts` — `GET /health` (checks DB connectivity, returns 503 on failure)

## App Assembly
- `src/app.ts` — `createApp()` wires middleware and routes in order; error handler registered last
- `src/server.ts` — entry point, starts the HTTP server on `env.port`
- `src/types/express.d.ts` — augments `Express.Request` with `user` and `validatedQuery`

## Tests
- `tests/integration/auth.test.ts` — register/login happy paths, validation failures (bad email, short password), generic 409/401 error mapping
- `tests/integration/tasks.test.ts` — missing/invalid token → 401, ownership guard → 404 for missing/other-user tasks, create validation (title length), successful get/delete
