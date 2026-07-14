# Business Rules — task-manager-api

## BR-1: Email Uniqueness
Each User's email must be unique across the system. Registration with an already-registered email is rejected.
- **On conflict**: Return a generic `409 Conflict` with message "Registration failed" — do not reveal whether the email specifically is the reason (prevents user enumeration).

## BR-2: Password Requirements
Per SECURITY-12: minimum 8 characters. Passwords are hashed with an adaptive algorithm (bcrypt or argon2) before storage; the plaintext password is never persisted or logged.

## BR-3: Field Length Limits
- Task `title`: required, 1–200 characters
- Task `description`: optional, 0–2000 characters
- User `email`: required, valid email format, max 255 characters
Enforced at the API validation layer (SECURITY-05) and mirrored as database constraints (NFR-3).

## BR-4: Status Values
Task `status` must be one of `pending`, `in_progress`, `complete`. Transitions between any two statuses are unrestricted (e.g., `complete` → `pending` is allowed, to support "reopening" a task).

## BR-5: Priority Values
Task `priority` must be one of `low`, `medium`, `high`. No default business meaning beyond sort ordering (high > medium > low) for FR-3.2 sorting.

## BR-6: Due Dates
`dueDate` is optional. Due dates in the past are permitted on both create and update (supports logging already-overdue work and natural time progression). No validation rejects past dates.

## BR-7: Task Ownership (Object-Level Authorization)
Every Task operation (read, update, delete) MUST verify `task.userId == requestingUser.id`. A request for a Task ID that exists but belongs to another user returns `404 Not Found` (not `403 Forbidden`), to avoid confirming the task's existence to non-owners. (Satisfies SECURITY-08.)

## BR-8: Overdue Computation
A task is "overdue" when `dueDate < now()` AND `status != 'complete'`. This is computed at read time (not stored) so it is always consistent with the current time and status — see domain-entities.md.

## BR-9: Task Listing Behavior
The list-tasks endpoint supports:
- Pagination via `limit`/`offset` query parameters (default limit: 20, max: 100)
- Filtering by `status` and `priority`
- Sorting by `dueDate` or `priority` (ascending/descending)
Only the requesting user's own tasks are ever returned (see BR-7).

## BR-10: Error Response Shape
All error responses use the envelope:
```json
{ "error": { "code": "SOME_ERROR_CODE", "message": "Human-readable, generic message" } }
```
Messages MUST NOT include stack traces, internal paths, or database details (SECURITY-09, SECURITY-15).

## BR-11: Authentication Required by Default
All endpoints require a valid auth token except `POST /auth/register` and `POST /auth/login` (SECURITY-08 deny-by-default).

## Testable Properties (PBT-01)
| Component/Rule | Property Category | Description |
|---|---|---|
| Overdue computation (BR-8) | Invariant | For any task, `isOverdue(task, now)` is deterministic given the same `dueDate`, `status`, and `now` — recomputing never changes the result for fixed inputs |
| Task JSON (de)serialization | Round-trip | `deserialize(serialize(task)) == task` for all valid generated Task objects |
| Task listing filter/sort (BR-9) | Invariant | Filtering by status/priority never returns a task that doesn't match the filter; sorting always produces a non-decreasing/non-increasing sequence by the chosen key |
| Password hashing | Round-trip (one-way) | `verify(hash(password), password) == true` for all valid generated passwords (verification round-trip, not literal serialization) |
| Status transitions (BR-4) | No PBT properties identified | Unrestricted transitions — no invariant to test beyond enum membership, covered by validation, not PBT |
