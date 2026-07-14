# Code Generation Plan — task-manager-api

## Unit Context
- **Application Code Root**: `/Users/amonkats/Documents/Task-Manager/task-manager-api/`
- **Documentation Root**: `aidlc-docs/construction/task-manager-api/code/`
- **Dependencies**: None (standalone new service, no other units)
- **Interfaces/Contracts**: REST API, JSON over HTTP (see business-logic-model.md for endpoint behaviors)
- **Database entities owned**: `User`, `Task` (domain-entities.md)
- **Service boundaries**: Entire API is one unit — auth (register/login) + task CRUD, all owned by this unit
- **Requirements traceability**: FR-1 (auth), FR-2 (task CRUD), FR-3 (priority), FR-4 (due dates), FR-5 (status) — requirements.md
- **This plan is the single source of truth for Code Generation.** Steps are executed in order; each is marked [x] immediately on completion.

## Steps

### Step 1: Project Structure Setup
- [x] Create `package.json` (Express, Prisma, JWT, bcrypt, Zod, Pino, express-rate-limit, Jest, fast-check, supertest, ts-node/typescript)
- [x] Create `tsconfig.json`
- [x] Create `.env.example` (DATABASE_URL, JWT_SECRET, PORT)
- [x] Create `.gitignore` (node_modules, .env, dist)
- [x] Create folder skeleton: `src/{routes,controllers,services,repositories,middleware,validation,utils,config}`, `tests/{unit,integration}`, `prisma/`

### Step 2: Database Schema (Prisma)
- [x] Create `prisma/schema.prisma` with `User` and `Task` models (domain-entities.md), including indexes on `Task.userId` and unique index on `User.email` (nfr-design-patterns.md)
- [x] Document migration approach in code documentation (`aidlc-docs/construction/task-manager-api/code/database.md`)

### Step 3: Repository Layer Generation
- [x] `src/repositories/userRepository.ts` — create, findByEmail, findById
- [x] `src/repositories/taskRepository.ts` — create, findById, findManyByUser (with filter/sort/pagination per BR-9), update, delete

### Step 4: Repository Layer Unit Testing
- [x] `tests/unit/repositories/taskRepository.test.ts` (example-based, against a test database or mocked Prisma client)

### Step 5: Repository Layer Summary
- [x] Write `aidlc-docs/construction/task-manager-api/code/repository-layer-summary.md`

### Step 6: Business Logic Generation (Services)
- [x] `src/services/authService.ts` — register (BR-1, BR-2), login (generic 401 on failure)
- [x] `src/services/taskService.ts` — create/list/get/update/delete with ownership enforcement (BR-7) and overdue computation (BR-8)
- [x] `src/utils/overdue.ts` — pure function `isOverdue(dueDate, status, now)` (BR-8, isolated for PBT)

### Step 7: Business Logic Unit Testing
- [x] `tests/unit/services/authService.test.ts` (example-based: registration, duplicate email, login success/failure)
- [x] `tests/unit/services/taskService.test.ts` (example-based: CRUD, ownership denial → 404)
- [x] `tests/unit/utils/overdue.property.test.ts` — **PBT-03 invariant**: `isOverdue` is deterministic for fixed inputs; overdue only when `dueDate < now && status !== 'complete'` (fast-check, domain generators for date/status)
- [x] `tests/unit/utils/taskSerialization.property.test.ts` — **PBT-02 round-trip**: `deserialize(serialize(task)) === task` for generated Task objects

### Step 8: Business Logic Summary
- [x] Write `aidlc-docs/construction/task-manager-api/code/business-logic-summary.md`

### Step 9: API Layer Generation
- [x] `src/middleware/requestLogger.ts` (Pino HTTP logging + correlation ID)
- [x] `src/middleware/rateLimiter.ts` (general limiter + strict auth-endpoint limiter)
- [x] `src/middleware/auth.ts` (JWT verification, attaches `req.user`)
- [x] `src/middleware/validate.ts` (Zod schema validation wrapper)
- [x] `src/middleware/ownershipGuard.ts` (BR-7 object-level authorization for `/tasks/:id` routes)
- [x] `src/middleware/errorHandler.ts` (global error handler, BR-10 envelope, SECURITY-09/15)
- [x] `src/validation/authSchemas.ts`, `src/validation/taskSchemas.ts` (Zod schemas, BR-3)
- [x] `src/controllers/authController.ts`, `src/controllers/taskController.ts`
- [x] `src/routes/authRoutes.ts`, `src/routes/taskRoutes.ts`, `src/routes/healthRoutes.ts`
- [x] `src/app.ts` (Express app assembly, middleware chain per logical-components.md)
- [x] `src/server.ts` (entry point, starts HTTP server)
- [x] `src/config/env.ts` (typed environment variable loading)
- [x] `src/config/prismaClient.ts` (Prisma client singleton)

### Step 10: API Layer Unit/Integration Testing
- [x] `tests/integration/auth.test.ts` (supertest: register, duplicate register → 409, login success/failure → 401)
- [x] `tests/integration/tasks.test.ts` (supertest: CRUD happy path, cross-user access → 404, validation failures → 400, unauthenticated → 401)

### Step 11: API Layer Summary
- [x] Write `aidlc-docs/construction/task-manager-api/code/api-layer-summary.md`

### Step 12: Documentation Generation
- [x] `README.md` (setup, run, test instructions — full detail deferred to Build and Test stage, this is a quick-start)
- [x] `aidlc-docs/construction/task-manager-api/code/api-documentation.md` (endpoint list: method, path, request/response shape, status codes)

### Step 13: Deployment Artifacts (local dev only — no cloud target chosen)
- [x] `Dockerfile` (Node.js runtime, production build)
- [x] `docker-compose.yml` (app + PostgreSQL, for local development only)
- [x] `.dockerignore`

## Story/Requirement Traceability
| Step | Requirement(s) Covered |
|---|---|
| 2, 3, 6 | FR-2 (Task CRUD), FR-3 (Priority), FR-4 (Due Date), FR-5 (Status) |
| 6, 9 | FR-1 (Auth) |
| 6, 7 | NFR-2 (PBT), BR-8 (overdue) |
| 9 | NFR-1 (Security baseline controls) |
