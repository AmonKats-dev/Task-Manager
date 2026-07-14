# Logical Components — task-manager-api

## Middleware Chain (applied in order, per request)
1. **Request logging middleware** — Pino HTTP logger; assigns/propagates a correlation/request ID (SECURITY-03)
2. **Rate-limit middleware** — general limiter on all routes; stricter limiter additionally applied to `/auth/login` and `/auth/register` (SECURITY-11, SECURITY-12)
3. **Auth middleware** — verifies JWT signature/expiration/issuer, attaches `req.user`; skipped only for `/auth/login`, `/auth/register`, and `/health` (SECURITY-08 deny-by-default)
4. **Validation middleware** — Zod schema validation per route, rejects malformed/oversized input before it reaches business logic (SECURITY-05)
5. **Ownership-check guard** — for any route referencing a Task by ID, verifies `task.userId === req.user.id` before allowing read/update/delete (SECURITY-08, BR-7)
6. **Route handler / business logic** — implements the workflows from business-logic-model.md
7. **Global error-handling middleware** — last in chain; catches all errors, maps to the standard error envelope (BR-10), logs full detail server-side via Pino, returns only generic messages to the client (SECURITY-09, SECURITY-15)

## Application Layers
- **Routes**: Express route definitions (`/auth/*`, `/tasks/*`, `/health`)
- **Controllers**: Thin request/response adapters — parse validated input, call services, shape responses
- **Services**: Business logic — registration, login, task CRUD, ownership enforcement, overdue computation (business-logic-model.md workflows)
- **Repository / Data Access**: Prisma client wrapped in a repository layer per entity (`UserRepository`, `TaskRepository`) — isolates ORM usage from services (maintainability, testability)

## Infrastructure-Adjacent Components (logical only — no physical infra chosen yet)
- **Database**: PostgreSQL (single instance for v1)
- **Health check**: `GET /health` — lightweight endpoint checking DB connectivity, used for liveness/readiness once a deployment target exists

## Data Flow Summary
```
Client → [Logging] → [Rate Limit] → [Auth] → [Validation] → [Ownership Guard] → Controller → Service → Repository → PostgreSQL
                                                                                      ↓ (any error)
                                                                              [Global Error Handler] → Client
```
