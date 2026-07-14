# Repository Layer Summary — task-manager-api

## Files
- `src/repositories/userRepository.ts` — `create`, `findByEmail`, `findById`
- `src/repositories/taskRepository.ts` — `create`, `findById`, `findManyByUser` (filter by status/priority, sort by dueDate/priority, pagination via limit/offset, returns total count), `update`, `delete`

## Design Notes
- Thin wrapper over Prisma — isolates ORM usage so services can be tested against a mocked repository interface.
- `findManyByUser` always scopes by `userId` — callers (services) never need to remember to filter by owner, reducing the risk of an IDOR bug (SECURITY-08, BR-7).
- Sorting by `priority` relies on the Postgres enum's declared order (`low`, `medium`, `high`) matching the intended severity ordering — no extra mapping needed.

## Tests
- `tests/unit/repositories/taskRepository.test.ts` — example-based tests against a mocked Prisma client, covering create/find/list-with-filters/update/delete.
