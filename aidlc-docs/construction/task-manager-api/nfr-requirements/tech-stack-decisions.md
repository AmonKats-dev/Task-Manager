# Tech Stack Decisions — task-manager-api

| Concern | Choice | Rationale |
|---|---|---|
| Runtime | Node.js (LTS) | Set in Requirements Analysis (default applied) |
| Web framework | Express | Set in Requirements Analysis (default applied) |
| Database | PostgreSQL | Set in Requirements Analysis (default applied) |
| ORM | Prisma | Strong TypeScript support, built-in migrations, satisfies SECURITY-05 (parameterized queries by default, no raw string concatenation) |
| Auth token mechanism | JWT | Stateless — no server-side session store needed, keeps the app horizontally scalable by default (see Scalability NFR) |
| Password hashing | bcrypt | Adaptive hashing algorithm, satisfies SECURITY-12 |
| Input validation | Zod | Schema validation + TypeScript type inference, satisfies SECURITY-05 |
| Logging | Pino | Structured JSON logging, low overhead, satisfies SECURITY-03 |
| Property-based testing framework | fast-check | Satisfies PBT-09; integrates with Jest |
| Test runner | Jest | Standard for Node.js; supports both example-based and fast-check property-based tests |
| Rate limiting | express-rate-limit | Applied to `/auth/login` and `/auth/register` to satisfy SECURITY-11 (rate limiting) and SECURITY-12 (brute-force protection) |
| Dependency lock | package-lock.json (npm) | Satisfies SECURITY-10 (dependency pinning) |

## Deferred Decisions
- **Deployment target / infrastructure** (containers, cloud provider, etc.): not yet specified — Infrastructure Design stage was skipped per the execution plan and can be revisited when a deployment target is known.
- **Monitoring/APM vendor**: deferred to when infrastructure is chosen (see nfr-requirements.md Monitoring & Alerting).
