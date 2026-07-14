# Build Instructions — task-manager-api

## Prerequisites
- **Build Tool**: npm (Node.js >= 20)
- **Dependencies**: see `package.json` — Express, Prisma/@prisma/client, jsonwebtoken, bcrypt, zod, pino/pino-http, express-rate-limit (runtime); typescript, ts-node-dev, jest/ts-jest, fast-check, supertest (dev)
- **Environment Variables**: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN` (default `1h`), `PORT` (default `3000`), `NODE_ENV` — see `.env.example`
- **System Requirements**: PostgreSQL 14+ reachable at `DATABASE_URL` (for running the app; not required for unit/integration tests, which mock the data layer)

## Build Steps

### 1. Install Dependencies
```bash
cd task-manager-api
npm install
```
**Verified**: ran successfully — 497 packages installed, `package-lock.json` generated and committed (SECURITY-10 dependency pinning).

### 2. Configure Environment
```bash
cp .env.example .env
# edit .env — set a real JWT_SECRET and DATABASE_URL
```

### 3. Generate Prisma Client & Apply Migrations
```bash
npm run prisma:generate
npm run prisma:migrate       # development — creates/applies migrations
# or, in CI/production:
npm run prisma:migrate:deploy
```
**Verified**: `npx prisma generate` ran successfully, generating the Prisma Client from `prisma/schema.prisma`.

### 4. Build
```bash
npm run build
```
**Verified**: `tsc` compiled cleanly with **zero errors** after one fix (see Troubleshooting) — output written to `dist/` (`app.js`, `server.js`, and all subdirectories mirroring `src/`).

### 5. Verify Build Success
- **Expected Output**: `dist/server.js` and `dist/app.js` present, no TypeScript compiler errors
- **Build Artifacts**: `dist/` (transpiled JS + source maps)
- **Common Warnings**: `npm install` prints deprecation warnings for transitive sub-dependencies (`inflight`, `rimraf`, `glob`, etc., pulled in by tooling) — these are pre-existing upstream warnings, not from application code, and do not affect the build.

## Troubleshooting

### Build Fails with a jsonwebtoken Type Error
- **Cause**: `jwt.sign`'s `expiresIn` option expects a branded `StringValue | number` type from the `ms` library, not a plain `string`. `env.jwtExpiresIn` is read from `process.env` as a plain `string`.
- **Solution**: Cast at the call site: `expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn']` (already applied in `src/services/authService.ts` — encountered and fixed during this Build and Test pass).

### Build Fails with Prisma Client Not Found
- **Cause**: `@prisma/client` types/JS are generated on demand and are not checked into version control.
- **Solution**: Run `npm run prisma:generate` before `npm run build` or `npm test` (already required by Step 3 above).

### npm audit Reports High-Severity Vulnerabilities
- **Cause**: `bcrypt`'s optional native-binary installer (`@mapbox/node-pre-gyp`) depends on a vulnerable version of `tar`. This is a **build-time-only** transitive dependency (used to fetch prebuilt binaries during `npm install`), not part of the shipped runtime code path.
- **Verified**: `npm audit fix` does not resolve it without a breaking change to `bcrypt`'s toolchain. Documented here as a known, accepted, non-blocking finding per SECURITY-10 (vulnerability scanning is configured and was run; this specific finding is tracked rather than silently ignored). Re-check with `npm audit` periodically as upstream fixes land.
