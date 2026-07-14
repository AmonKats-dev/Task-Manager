# NFR Design Patterns — task-manager-api

## Resilience Patterns
- **Database failure handling**: Fail closed. On connection/query failure, catch the error, log it (SECURITY-03), and return `503 Service Unavailable` with the standard error envelope (BR-10). The Prisma connection pool is configured with a small bounded number of quick retries with backoff for transient failures — no request queuing, no silent data loss.
- **Resource cleanup**: All database operations use Prisma's connection pooling and transaction scoping so connections are always released, including on error paths (SECURITY-15).

## Scalability Patterns
- **Statelessness**: Enforced. No server-side session or in-memory per-user state is held across requests — JWT carries all auth state. This makes horizontal scale-out a deployment-time decision only, not an application redesign, when/if scale requirements grow beyond the current single-instance target.

## Performance Patterns
- **Indexing**: Defined upfront (cheap, high-value):
  - `Task.userId` — indexed (every task query filters by owner, per BR-7)
  - `User.email` — unique index (required for BR-1 uniqueness check and login lookup)
- **No premature optimization**: No caching layer, connection multiplexing, or query batching introduced for v1 — matches the "small scale" NFR.

## Security Patterns
- **Rate limiting**: Two tiers —
  - Strict limiter on `/auth/login` and `/auth/register` (brute-force protection, SECURITY-12)
  - General limiter across all other endpoints (abuse prevention, SECURITY-11), less strict than the auth-endpoint tier
- **Defense in depth**: Layered controls per request — rate limit → auth middleware (token validation) → validation middleware (Zod) → ownership guard → business logic. No single layer is the sole control (SECURITY-11).
- **Fail-safe defaults**: Global error handler is the last middleware in the chain; any uncaught error is converted to a generic `500` response, never leaking internals (SECURITY-09, SECURITY-15).

## Applicability Notes
- Availability/DR patterns (multi-AZ, failover) are marked **N/A** for this design pass — best-effort availability was the stated NFR, and no deployment target/Infrastructure Design is in scope yet.
