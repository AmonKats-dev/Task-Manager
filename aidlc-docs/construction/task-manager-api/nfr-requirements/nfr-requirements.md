# NFR Requirements — task-manager-api

## Scalability
- **Expected scale**: Small — single-instance deployment target for v1, hundreds to low-thousands of users. No sharding, caching layer, or multi-region design required now.
- **Design implication**: Application MUST remain stateless (no in-memory session state) so it can be horizontally scaled later without redesign — this is satisfied by the JWT decision below, at no extra cost now.

## Performance
- **Targets**: No hard SLA — standard REST responsiveness expected (sub-second for typical CRUD operations under normal load). No load testing required for v1.

## Availability & Reliability
- **Uptime**: Best-effort — no formal SLA, single instance/single region acceptable for v1.
- **Reliability**: Per SECURITY-15 (already mandatory via Security Baseline): explicit error handling on all external calls, fail-closed behavior, global error handler, resource cleanup on error paths.

## Security (per Security Baseline extension — enforced, see security-baseline.md)
All 15 SECURITY rules apply as blocking constraints. Concrete mappings for this unit:
- SECURITY-01 (encryption at rest/in transit): PostgreSQL connection over TLS; encryption at rest is a deployment-time concern (deferred — no deployment target chosen yet; documented as a follow-up for Infrastructure Design if/when re-scoped)
- SECURITY-03 (app logging): Pino structured logger, no sensitive fields logged (passwords, tokens redacted)
- SECURITY-05 (input validation): Zod schemas on every endpoint
- SECURITY-08 (access control): auth middleware (deny-by-default) + per-request ownership check (BR-7)
- SECURITY-09 (hardening): generic error responses, no framework/version leakage
- SECURITY-10 (supply chain): package-lock.json committed, `npm audit` as a documented CI/build step
- SECURITY-12 (auth/credentials): bcrypt password hashing, JWT expiration, brute-force protection via rate limiting on `/auth/login`
- SECURITY-15 (fail-safe defaults): global Express error-handling middleware

## Reliability / Testability (per Property-Based Testing extension — Partial mode)
- PBT-09: Framework = **fast-check**, integrated with Jest (see tech-stack-decisions.md)
- PBT-02, PBT-03, PBT-07, PBT-08 enforced as blocking for round-trip/invariant properties identified in business-rules.md

## Maintainability
- Layered architecture: routes → controllers → services → data access (repository pattern over the ORM)
- Structured logging (Pino) for operational visibility
- Zod schemas double as both validation and (via type inference) TypeScript types, reducing drift between validation and types

## Usability
- N/A — this is a backend API with no UI; usability requirements deferred to any future client application

## Monitoring & Alerting
- **Scope for this pass**: Application-level only — structured logs (Pino) and a `/health` endpoint for liveness checks. Infrastructure-level dashboards, alerting rules, and APM integration are deferred until a deployment target is chosen (would then trigger Infrastructure Design).
