# Integration Test Instructions — task-manager-api

## Purpose
task-manager-api is a single unit with no other services to integrate with. "Integration" here means testing the full middleware chain + routing + controller wiring together (via supertest, against the real Express app but with the data layer mocked), plus an optional true end-to-end pass against a real PostgreSQL instance.

## Test Scenarios (supertest, data layer mocked)

### Scenario 1: Auth routes — validation, conflict, and credential handling
- **Description**: `POST /auth/register` and `POST /auth/login` end-to-end through the real middleware chain (rate limiter → validation → controller → error handler)
- **Setup**: none — `authService` is mocked so no real database is touched
- **Test Steps**: see `tests/integration/auth.test.ts`
- **Expected Results**: `201` on successful registration, `400` on invalid email/short password, `409` (generic message) on duplicate email, `200` + token on successful login, `401` (generic message) on bad credentials
- **Cleanup**: none required (mocks reset automatically via `clearMocks: true` in `jest.config.js`)

### Scenario 2: Task routes — auth enforcement and ownership
- **Description**: Verifies the auth middleware and ownership guard reject unauthorized/cross-user access before reaching business logic
- **Setup**: a real JWT is signed with the test `JWT_SECRET` (see `tests/setupEnv.ts`); Prisma client and `taskService` are mocked
- **Test Steps**: see `tests/integration/tasks.test.ts`
- **Expected Results**: `401` with no/invalid token, `404` for a missing or not-owned task (BR-7 — same response either way), `201`/`200`/`204` for owned-task operations, `400` for a title over the length limit
- **Cleanup**: none required

## Run Integration Tests

### 1. Execute Integration Test Suite
```bash
npx jest tests/integration
```
**Verified (this pass)**: both integration suites pass — `tests/integration/auth.test.ts` (6 tests), `tests/integration/tasks.test.ts` (7 tests).

### 2. Verify Service Interactions
- **Test Scenarios**: see Scenario 1 and 2 above
- **Expected Results**: confirmed via the passing test run (7 test suites, 42 tests total, 0 failures)
- **Logs Location**: Pino structured JSON logs printed to stdout during the test run (each request logged with a correlation ID, per SECURITY-03); sensitive fields (`authorization` header, `password`) are redacted

## Optional: True End-to-End Pass Against a Real Database
Since no deployment target was chosen (Infrastructure Design was skipped), this is a manual/local verification step, not part of the automated suite:

### 1. Start a Real PostgreSQL Instance
```bash
docker compose up -d db
```

### 2. Configure and Migrate
```bash
cp .env.example .env   # ensure DATABASE_URL points at localhost:5432
npm run prisma:migrate
```

### 3. Run the App and Exercise It Manually
```bash
npm run dev
curl -X POST http://localhost:3000/auth/register -H 'Content-Type: application/json' -d '{"email":"a@example.com","password":"password123"}'
curl http://localhost:3000/health
```

### 4. Cleanup
```bash
docker compose down
```
