# NFR Design Plan — task-manager-api

## Plan Steps
- [x] Analyze NFR requirements (nfr-requirements.md, tech-stack-decisions.md)
- [x] Generate clarifying questions for NFR design patterns
- [x] Collect and analyze answers (all 5 answered with recommended defaults, per user's "use recommended defaults")
- [x] Generate `nfr-design-patterns.md`
- [x] Generate `logical-components.md`
- [x] Present completion message and await approval

## Clarifying Questions

### Resilience Patterns

## Question 1: Database Failure Handling
How should the API behave if the PostgreSQL connection is temporarily unavailable?

A) Fail closed: return `503 Service Unavailable` immediately, with a bounded connection-pool retry (e.g., a few quick retries with backoff) — no queuing of writes

B) Queue/retry requests until the database recovers

C) Other (please describe after [Answer]: A (default applied)tag below)

[Answer]: A (default applied)

### Scalability Patterns

## Question 2: Statelessness Enforcement
Given the small-scale/single-instance target but JWT-based stateless auth, should the design still formally enforce "no server-side session state" as a pattern (so scaling out later is a non-event)?

A) Yes — enforce statelessness now (no in-memory session/user state across requests) even though only one instance runs initially

B) Not necessary for v1 — acceptable to revisit if/when scaling out

[Answer]: A (default applied)

### Performance Patterns

## Question 3: Database Query Optimization
Should specific indexes be called out now, or left to be added later based on observed usage?

A) Define obvious indexes now: `Task.userId` (every query filters by owner) and `User.email` (unique lookup on login) — cheap to add upfront, high value

B) Defer all indexing decisions until performance issues are observed

[Answer]: A (default applied)

### Security Patterns

## Question 4: Rate Limiting Scope
NFR requirements call for rate limiting on `/auth/login` and `/auth/register`. Should rate limiting also apply more broadly?

A) Yes — apply a general rate limit to all endpoints (e.g., 100 req/min per IP or per token) in addition to the stricter auth-endpoint limits

B) No — limit rate limiting to just the auth endpoints as already decided

C) Other (please describe after [Answer]: A (default applied)tag below)

[Answer]: A (default applied)

### Logical Components

## Question 5: Middleware/Component Breakdown
Does the following logical component breakdown match your expectations for how cross-cutting concerns should be organized?
- Auth middleware (JWT verification, attaches `req.user`)
- Validation middleware (Zod schema per route)
- Ownership-check guard (per-resource authorization, BR-7)
- Rate-limit middleware (auth routes + optionally global)
- Global error-handling middleware (catches all errors, formats per BR-10, logs via Pino)
- Request logging middleware (Pino HTTP logger, correlation ID per request)

A) Yes — this breakdown is appropriate

B) No — I want changes, described after [Answer]: A (default applied)tag below

[Answer]: A (default applied)
