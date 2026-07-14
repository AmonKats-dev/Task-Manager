# Domain Entities — task-manager-api

## Entity: User
| Field | Type | Constraints |
|---|---|---|
| id | UUID (v4) | Primary key, generated server-side |
| email | string | Required, unique, valid email format, max 255 chars |
| passwordHash | string | Required, never exposed via API, adaptive hash (bcrypt/argon2) |
| createdAt | timestamp | Set on creation, immutable |
| updatedAt | timestamp | Updated on any change |

## Entity: Task
| Field | Type | Constraints |
|---|---|---|
| id | UUID (v4) | Primary key, generated server-side |
| userId | UUID | Required, foreign key → User.id (ownership) |
| title | string | Required, max 200 chars |
| description | string | Optional, max 2000 chars |
| status | enum | Required, one of: `pending`, `in_progress`, `complete`. Default: `pending` |
| priority | enum | Required, one of: `low`, `medium`, `high`. Default: `medium` |
| dueDate | timestamp | Optional. Past dates permitted (see business-rules.md BR-6) |
| createdAt | timestamp | Set on creation, immutable |
| updatedAt | timestamp | Updated on any change |

## Relationships
- **User 1 — N Task**: A User owns zero or more Tasks. A Task belongs to exactly one User (`userId` foreign key, `ON DELETE CASCADE`).
- No other entities or relationships in v1 (no categories, tags, assignees, or shared tasks — see requirements.md Out of Scope).

## Derived / Computed Fields
- **isOverdue** (Task, computed, not stored): `true` when `dueDate` is in the past AND `status != 'complete'`. Computed at read time, not persisted, to avoid staleness (PBT-03 invariant candidate: recomputing `isOverdue` for the same inputs is deterministic).
