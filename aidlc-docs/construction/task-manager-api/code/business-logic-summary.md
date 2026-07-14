# Business Logic Summary — task-manager-api

## Files
- `src/services/authService.ts` — `register` (BR-1 uniqueness, BR-2 hashing), `login` (generic 401 on any failure, no user enumeration)
- `src/services/taskService.ts` — `createTask`, `getTask`, `listTasks` (BR-9 filter/sort/pagination), `updateTask`, `deleteTask` — every read/update/delete enforces ownership via `getOwnedTaskOrThrow` (BR-7)
- `src/utils/overdue.ts` — pure `isOverdue(dueDate, status, now)` (BR-8), isolated for property-based testing
- `src/utils/taskSerialization.ts` — `serializeTask`/`deserializeTask` round-trip pair (ISO date string encoding), isolated for PBT-02
- `src/utils/errors.ts` — `AppError` hierarchy (`NotFoundError`, `UnauthorizedError`, `ConflictError`, `ValidationError`, `ServiceUnavailableError`) mapped to HTTP status codes by the global error handler

## Design Notes
- Ownership enforcement (BR-7) is centralized in one private helper (`getOwnedTaskOrThrow`) rather than repeated per method, so every Task operation gets the same 404-for-non-owned behavior "for free."
- `isOverdue` and the serialization pair are extracted as pure functions specifically so they have no dependencies to mock in property-based tests (PBT-07 generator quality — tests exercise real logic, not mocks).

## Tests
- `tests/unit/services/authService.test.ts` — example-based: successful registration, duplicate email conflict, successful login, wrong email/wrong password (both generic 401)
- `tests/unit/services/taskService.test.ts` — example-based: CRUD happy paths, cross-user access denial on get/update/delete, pagination defaults/cap, overdue flag behavior
- `tests/unit/utils/overdue.property.test.ts` — **PBT-03** invariant tests (determinism, reference-definition equivalence, null-due-date and complete-status edge cases)
- `tests/unit/utils/taskSerialization.property.test.ts` — **PBT-02** round-trip test using a domain-specific Task generator (PBT-07)
