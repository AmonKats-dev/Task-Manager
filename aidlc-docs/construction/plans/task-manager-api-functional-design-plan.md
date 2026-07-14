# Functional Design Plan — task-manager-api

**Note on prerequisites**: Application Design and Units Generation were explicitly skipped per the approved execution plan (single component, single unit — see `aidlc-docs/inception/plans/execution-plan.md`). Unit context is therefore derived directly from `aidlc-docs/inception/requirements/requirements.md` rather than a separate unit-of-work.md.

## Plan Steps
- [x] Analyze unit context (requirements.md — FR-1..FR-5, NFR-1..NFR-4)
- [x] Generate clarifying questions for remaining ambiguities
- [x] Collect and analyze answers (all 8 answered with recommended defaults, per user's "Approve and continue")
- [x] Generate `business-logic-model.md`
- [x] Generate `business-rules.md`
- [x] Generate `domain-entities.md`
- [x] Present completion message and await approval

## Clarifying Questions

Please answer each question by filling in the letter after `[Answer]:`. Choose "Other" if none fit.

### Domain Model

## Question 1: Entity Identifiers
What ID format should User and Task records use?

A) UUID (v4) — recommended for public-facing APIs, avoids sequential ID enumeration (aligns with SECURITY-08 IDOR prevention)

B) Auto-incrementing integer

C) Other (please describe after [Answer]: tag below)

[Answer]: A (default applied — UUID v4)

## Question 2: Timestamps
Should Task (and User) records track creation/update timestamps?

A) Yes — `createdAt` and `updatedAt` on both User and Task

B) No timestamps needed

C) Other (please describe after [Answer]: tag below)

[Answer]: A (default applied — createdAt/updatedAt on both)

### Business Rules

## Question 3: Field Constraints
What length limits should apply to text fields (per SECURITY-05 bounds requirement)?

A) Title: max 200 chars, Description: max 2000 chars (reasonable defaults)

B) I have different limits in mind — describe after [Answer]: tag below

[Answer]: A (default applied — Title max 200, Description max 2000)

## Question 4: Status Transition Rules
Can a task move freely between any status (Pending/In Progress/Complete), or are transitions restricted?

A) Freely between any status — no restrictions

B) Restricted linear flow: Pending → In Progress → Complete (no skipping, no going backward)

C) Other (please describe after [Answer]: tag below)

[Answer]: A (default applied — freely between any status)

## Question 5: Due Dates in the Past
Should the API allow creating/updating a task with a due date in the past?

A) Yes — allow it (useful for logging already-overdue work retroactively)

B) No — reject due dates in the past on create (but allow on update, e.g. task naturally becomes overdue over time)

C) Other (please describe after [Answer]: tag below)

[Answer]: A (default applied — allow past due dates)

### Data Flow

## Question 6: Task Listing — Pagination & Filtering
How should the "list my tasks" endpoint behave?

A) Support pagination (limit/offset or cursor) plus filtering by status and priority, and sorting by due date or priority

B) Simple — return all of a user's tasks in one response, no pagination/filtering needed for v1

C) Other (please describe after [Answer]: tag below)

[Answer]: A (default applied — pagination + filtering + sorting)

### Error Handling

## Question 7: Error Response Format
What shape should error responses take?

A) Standard JSON envelope: `{ "error": { "code": "...", "message": "..." } }` with generic messages (per SECURITY-09/15 — no internal details leaked)

B) Other (please describe after [Answer]: tag below)

[Answer]: A (default applied — standard JSON error envelope)

### Business Scenarios

## Question 8: Duplicate Registration
What should happen if someone registers with an email that's already taken?

A) Reject with a generic 409 Conflict error (avoid confirming which emails exist, per security best practice) — message like "Registration failed"

B) Reject with an explicit "email already registered" message

C) Other (please describe after [Answer]: tag below)

[Answer]: A (default applied — generic 409 Conflict, no email confirmation)
