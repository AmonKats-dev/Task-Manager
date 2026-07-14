# Requirements — task-manager-api

## Intent Analysis Summary
- **User Request**: "Using AI-DLC, build a REST API for task management with user authentication, task CRUD operations, priority levels, and due date tracking."
- **Request Type**: New Project (Greenfield)
- **Scope Estimate**: Single Component (one backend service)
- **Complexity Estimate**: Moderate

## Confirmed Project Decisions
| Decision | Value | Source |
|---|---|---|
| Core purpose | Personal task management — each authenticated user manages their own private tasks (no team/shared-board features in v1) | User-stated, pre-filled & confirmed |
| Auth model | Multi-user, self-managed signup/login (email + password or token-based), no external IdP | User-stated, pre-filled & confirmed |
| Feature scope | Tasks with title, description, status, priority level, due date — no categories/tags/collaboration in v1 | User-stated, pre-filled & confirmed |
| Tech stack | Node.js / Express | Default applied |
| Data storage | PostgreSQL | Default applied |
| Maturity target | Production-grade (proper error handling, validation, security from the start) | Default applied |

## Extension Configuration
| Extension | Status | Notes |
|---|---|---|
| Security Baseline | **Enabled** | All SECURITY-01..15 rules enforced as blocking constraints in subsequent stages |
| Property-Based Testing | **Partial** | Only PBT-02 (round-trip), PBT-03 (invariants), PBT-07 (generator quality), PBT-08 (shrinking/reproducibility), PBT-09 (framework selection) enforced as blocking; others advisory |
| Resiliency Baseline | **Disabled** | Not applied — skipped per user default (appropriate given no stated HA/DR requirements) |

## Functional Requirements

### FR-1: User Registration & Authentication
- FR-1.1: Users can register with an email and password
- FR-1.2: Users can log in and receive an authentication token (session or JWT)
- FR-1.3: Users can log out (token/session invalidated)
- FR-1.4: Passwords are never stored or transmitted in plain text

### FR-2: Task CRUD Operations
- FR-2.1: Authenticated users can create a task with: title (required), description (optional), status, priority, due date
- FR-2.2: Authenticated users can list their own tasks
- FR-2.3: Authenticated users can retrieve a single task they own
- FR-2.4: Authenticated users can update a task they own (any field)
- FR-2.5: Authenticated users can delete a task they own
- FR-2.6: A user MUST NOT be able to view, modify, or delete another user's tasks (object-level authorization, see SECURITY-08)

### FR-3: Priority Levels
- FR-3.1: Each task has a priority level from a fixed enumeration: Low, Medium, High
- FR-3.2: Tasks can be filtered/sorted by priority

### FR-4: Due Date Tracking
- FR-4.1: Each task has an optional due date
- FR-4.2: Tasks can be filtered/sorted by due date
- FR-4.3: The API surfaces whether a task is overdue (due date in the past and status not "complete")

### FR-5: Task Status
- FR-5.1: Each task has a status from a fixed enumeration: Pending, In Progress, Complete
- FR-5.2: Tasks can be filtered by status

## Non-Functional Requirements

### NFR-1: Security (per Security Baseline extension — see security-baseline.md)
- Passwords hashed with an adaptive algorithm (SECURITY-12)
- All endpoints require authentication by default; deny-by-default (SECURITY-08)
- Input validation on all API parameters (SECURITY-05)
- Structured application logging without sensitive data (SECURITY-03)
- Generic error messages to clients; no stack traces or internals leaked (SECURITY-09, SECURITY-15)
- TLS enforced in transit; encryption at rest for the database (SECURITY-01)
- Dependency lock file and vulnerability scanning (SECURITY-10)

### NFR-2: Testability (per Property-Based Testing extension, Partial mode)
- Round-trip PBT for any serialization/deserialization logic (e.g., task JSON (de)serialization)
- Invariant PBT for business rules (e.g., a task's due-date-overdue calculation, priority enum constraints)
- Domain-specific generators for User and Task objects
- PBT framework selected for Node.js: **fast-check**, integrated with the project's test runner (Jest)
- Shrinking and seed-based reproducibility enabled in CI

### NFR-3: Data Integrity
- Task ownership (user_id foreign key) enforced at the database level
- Critical fields (status, priority) constrained via enum/check constraints, not just application-level validation

### NFR-4: Maintainability
- Standard REST conventions (proper HTTP verbs/status codes)
- Layered architecture separating routes, business logic, and data access

## Out of Scope (v1)
- Team/shared task boards, task assignment to other users
- Categories, tags, or projects grouping
- Comments, notifications, or activity feeds
- External identity provider (SSO/OAuth2) integration
- Resiliency baseline practices (multi-region, DR, chaos testing) — explicitly deferred

## Summary
This is a moderate-complexity, single-component greenfield REST API: Node.js/Express + PostgreSQL, providing authenticated, per-user task management (CRUD, priority, due date, status), with production-grade security controls and partial property-based test coverage for round-trip/invariant logic.
