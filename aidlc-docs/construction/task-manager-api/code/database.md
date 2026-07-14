# Database — task-manager-api

## Schema
Defined in `prisma/schema.prisma`. Two models: `User` and `Task` (see domain-entities.md for field-level rationale).

- `User.email` — unique index (BR-1 uniqueness, login lookup)
- `Task.userId` — indexed (every task query filters by owner, per nfr-design-patterns.md)
- `Task.userId` — foreign key to `User.id` with `onDelete: Cascade` (deleting a user removes their tasks)
- `TaskStatus` and `TaskPriority` are Postgres enums, enforced at the database level (NFR-3 data integrity — not just application-level validation)

## Migrations
Run `npm run prisma:migrate` in development to create/apply migrations (generates a new migration under `prisma/migrations/`). Run `npm run prisma:migrate:deploy` in production/CI to apply existing migrations without prompting.

## Connection
`DATABASE_URL` is read from the environment (see `.env.example`). The Prisma client is instantiated once as a singleton (`src/config/prismaClient.ts`) and reused across the app to respect connection pooling.
