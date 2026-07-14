# Security Test Instructions — task-manager-api

Per the Security Baseline extension (enabled — see requirements.md), all 15 SECURITY-* rules apply. This file documents how each is verified for this unit, and the current compliance status.

## How to Run the Security-Relevant Checks

### 1. Dependency Vulnerability Scan (SECURITY-10)
```bash
npm audit
```
**Verified**: run during this pass — found 2 high-severity findings, both transitive to `bcrypt`'s optional native-binary installer (`@mapbox/node-pre-gyp` → `tar`), build-time only (not in the shipped runtime path). Not resolvable via `npm audit fix` without a breaking bcrypt toolchain change. Documented as a tracked, non-blocking exception — see build-instructions.md Troubleshooting.

### 2. Authentication / Authorization Tests (SECURITY-08, SECURITY-12)
Already covered by the automated test suite:
```bash
npx jest tests/integration/tasks.test.ts tests/integration/auth.test.ts
```
Verifies: no-token → 401, invalid-token → 401, cross-user task access → 404 (not 403, per BR-7), duplicate registration → generic 409, wrong credentials → generic 401.

### 3. Input Validation Tests (SECURITY-05)
Covered by `tests/integration/auth.test.ts` (invalid email, short password) and `tests/integration/tasks.test.ts` (oversized title). Zod schemas reject out-of-bounds input before it reaches business logic.

### 4. Manual Check — No Secrets in Source
```bash
git grep -niE '(password|secret|api[_-]?key)\s*=\s*["\x27][^"\x27]+["\x27]' -- 'task-manager-api/**/*.ts' || echo "clean"
```
**Verified**: no hardcoded credentials found; `JWT_SECRET`/`DATABASE_URL` are read from environment variables only (`src/config/env.ts`), `.env` is gitignored.

## Security Compliance Summary (SECURITY-01 through SECURITY-15)

| Rule | Status | Rationale |
|---|---|---|
| SECURITY-01 (encryption at rest/in transit) | Partial / Deferred | TLS to PostgreSQL and encryption-at-rest are deployment-environment concerns; no deployment target was chosen (Infrastructure Design explicitly skipped, user-approved). Documented in nfr-requirements.md. |
| SECURITY-02 (access logging on network intermediaries) | N/A | No load balancer/API gateway/CDN exists yet — no deployment target chosen. |
| SECURITY-03 (application-level logging) | Compliant | Pino structured logging with correlation ID; `authorization` header and `password` fields redacted. Verified in test output. |
| SECURITY-04 (HTTP security headers for HTML) | N/A | This is a JSON REST API with no HTML-serving endpoints. |
| SECURITY-05 (input validation) | Compliant | Zod schemas on every endpoint; verified via tests (400 on invalid email/short password/oversized title). |
| SECURITY-06 (least-privilege IAM policies) | N/A | No cloud IAM roles/policies exist yet — no deployment target chosen. |
| SECURITY-07 (restrictive network configuration) | N/A | No network/firewall configuration exists yet — no deployment target chosen. |
| SECURITY-08 (application-level access control) | Compliant | Deny-by-default auth middleware; object-level authorization via ownership guard + service-layer check (defense in depth); JWT validated server-side on every request; no CORS middleware installed (cross-origin requests blocked by default — no wildcard origin risk). |
| SECURITY-09 (hardening/misconfiguration prevention) | Compliant | Generic error messages in production responses; no default credentials; no sample/demo endpoints; no directory listing (no static file serving configured). |
| SECURITY-10 (software supply chain) | Compliant (with documented exception) | `package-lock.json` committed; `npm audit` run and documented (see above); dependencies from the official npm registry; no unused dependencies. |
| SECURITY-11 (secure design principles) | Compliant | Auth logic isolated in `authService`/`middleware/auth.ts`; rate limiting on all routes (stricter on `/auth/*`); misuse cases addressed (duplicate registration, cross-user access, brute-force login attempts). |
| SECURITY-12 (authentication & credential management) | Compliant (MFA N/A) | bcrypt adaptive hashing (cost 12); password min 8 chars (Zod); JWT expiration (default 1h); rate-limit-based brute-force protection; no hardcoded credentials. MFA is N/A — this system has no admin-role concept in v1 scope. |
| SECURITY-13 (software/data integrity verification) | Compliant | No deserialization of untrusted data beyond JSON body parsing (validated by Zod before use); no external CDN scripts (backend API only). |
| SECURITY-14 (alerting and monitoring) | Deferred | Alerting/dashboards require a deployment target and monitoring stack, explicitly deferred per nfr-requirements.md Monitoring & Alerting section. Structured logs (a prerequisite for future alerting) are in place. |
| SECURITY-15 (exception handling / fail-safe defaults) | Compliant | Global error handler catches all errors; fails closed (no bypass of auth/validation on error); generic messages to clients; verified via tests. |

**Blocking findings**: none. Items marked "Deferred" or "N/A" are consequences of the user-approved decision to skip Infrastructure Design (no deployment target chosen yet) — not oversights in this unit's own code, and are documented so they are revisited when a deployment target is selected.
