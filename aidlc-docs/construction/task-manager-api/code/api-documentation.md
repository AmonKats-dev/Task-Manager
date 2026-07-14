# API Documentation — task-manager-api

All responses use `{ "data": ... }` on success or `{ "error": { "code", "message" } }` on failure (BR-10).

## Authentication

### `POST /auth/register`
Public. Rate-limited (10 req/min/IP).

**Request body**:
```json
{ "email": "user@example.com", "password": "at-least-8-characters" }
```

**Responses**:
- `201` — `{ "data": { "id", "email", "createdAt", "updatedAt" } }`
- `400` — validation error (invalid email, password too short)
- `409` — generic `"Registration failed"` (email already registered — BR-1)

### `POST /auth/login`
Public. Rate-limited (10 req/min/IP).

**Request body**:
```json
{ "email": "user@example.com", "password": "..." }
```

**Responses**:
- `200` — `{ "data": { "token", "user": { "id", "email", "createdAt", "updatedAt" } } }`
- `400` — validation error
- `401` — generic `"Invalid credentials"` (wrong email or password — indistinguishable)

### `POST /auth/logout`
Requires `Authorization: Bearer <token>`.

**Note**: Auth is stateless (JWT, no server-side session — see nfr-design-patterns.md). This endpoint does not revoke the token server-side; it exists for API-contract completeness (FR-1.3) and to log the logout event. Token invalidation is client-side (discard the token after calling this).

**Responses**: `200` — `{ "data": { "message": "Logged out" } }`; `401` unauthenticated

## Tasks
All task routes require `Authorization: Bearer <token>`. General rate limit applies (100 req/min/IP).

### `POST /tasks`
**Request body**: `{ "title", "description"?, "status"?, "priority"?, "dueDate"? }`
- `title`: 1-200 chars, required
- `description`: 0-2000 chars, optional
- `status`: `pending` | `in_progress` | `complete` (default `pending`)
- `priority`: `low` | `medium` | `high` (default `medium`)
- `dueDate`: ISO date string, optional, past dates allowed (BR-6)

**Responses**: `201` with created task (includes computed `isOverdue`); `400` validation error; `401` unauthenticated

### `GET /tasks`
**Query params**: `status`, `priority`, `sortBy` (`dueDate`|`priority`), `sortDir` (`asc`|`desc`), `limit` (default 20, max 100), `offset` (default 0)

**Responses**: `200` — `{ "data": [Task...], "meta": { "total", "limit", "offset" } }` (only the requesting user's own tasks — BR-7)

### `GET /tasks/:id`
**Responses**: `200` with task; `404` if not found or not owned (BR-7); `401` unauthenticated

### `PATCH /tasks/:id`
**Request body**: any subset of `title`, `description`, `status`, `priority`, `dueDate`

**Responses**: `200` with updated task; `400` validation error; `404` if not found or not owned

### `DELETE /tasks/:id`
**Responses**: `204` no content on success; `404` if not found or not owned

## Health

### `GET /health`
Public, unauthenticated. Checks database connectivity.
**Responses**: `200` — `{ "data": { "status": "ok" } }`; `503` if the database is unreachable
