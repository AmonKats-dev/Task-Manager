# Business Logic Model — task-manager-api

## Core Workflows

### Workflow 1: User Registration
1. Client submits email + password to `POST /auth/register`
2. Validate input (format, length — BR-3)
3. Check email uniqueness (BR-1); if taken, return generic 409
4. Hash password (BR-2)
5. Persist User record
6. Return created User (without passwordHash) — no auto-login token in v1 response (client logs in separately)

### Workflow 2: Login
1. Client submits email + password to `POST /auth/login`
2. Look up User by email; if not found or password mismatch, return a generic `401 Unauthorized` ("Invalid credentials") — do not distinguish "no such user" from "wrong password" (prevents enumeration)
3. Verify password against stored hash
4. Issue auth token (session or JWT per NFR Requirements stage decision)
5. Return token to client

### Workflow 2b: Logout (FR-1.3 — added during Build and Test)
1. Client submits `POST /auth/logout` with a valid auth token
2. Validate token (BR-11)
3. Log the logout event (userId, timestamp — SECURITY-03)
4. Return `200 OK`

**Note**: because the NFR Requirements/Design stages chose stateless JWT (no server-side session store — see nfr-design-patterns.md Scalability Patterns), the server has no mechanism to revoke a token before its expiration. Invalidation is client-side (the client discards the token after this call succeeds). This was flagged as a gap between requirements.md (FR-1.3: "token/session invalidated") and the initial code generation pass, and resolved by adding this endpoint for API-contract completeness rather than introducing a server-side revocation list (which would reintroduce the state the NFR design deliberately avoided).

### Workflow 3: Create Task
1. Client submits task fields to `POST /tasks` with auth token
2. Validate token (BR-11); extract requesting user ID
3. Validate task fields (BR-3, BR-4, BR-5, BR-6)
4. Persist Task with `userId` = requesting user
5. Return created Task (including computed `isOverdue`, BR-8)

### Workflow 4: List Tasks
1. Client calls `GET /tasks` with auth token and optional query params (status, priority, sort, limit, offset)
2. Validate token; extract requesting user ID
3. Query only tasks where `userId` = requesting user (BR-7), applying filters/pagination/sort (BR-9)
4. Return paginated Task list, each with computed `isOverdue`

### Workflow 5: Get / Update / Delete Task
1. Client calls `GET|PATCH|DELETE /tasks/{id}` with auth token
2. Validate token; extract requesting user ID
3. Look up Task by ID
4. If not found OR `task.userId != requestingUser.id` → return `404 Not Found` (BR-7)
5. For PATCH: validate provided fields (BR-3-BR-6), apply update, refresh `updatedAt`
6. For DELETE: remove Task record
7. Return result (updated Task for PATCH, 204 for DELETE, Task for GET)

## Data Transformations
- **Task → API response**: adds computed `isOverdue` (BR-8); strips no fields (all Task fields are user-visible)
- **User → API response**: strips `passwordHash` — never serialized to any client-facing response

## Error Scenarios Covered
- Invalid/expired auth token → `401 Unauthorized`
- Validation failure (missing/malformed fields) → `400 Bad Request` with field-level detail in `error.message`
- Task not found or not owned → `404 Not Found`
- Duplicate email on registration → `409 Conflict`
- Unhandled server error → `500 Internal Server Error` with generic message (SECURITY-15 fail-safe default), full detail logged server-side only (SECURITY-03)
