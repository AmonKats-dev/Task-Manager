# Requirements Clarification Questions — task-manager-api

Please answer each open question by filling in the letter choice after the `[Answer]:` tag.
If none of the options match your needs, choose the last option (Other) and describe your preference.

## Resolved from your request
Your message stated: *"a REST API for task management with user authentication, task CRUD operations, priority levels, and due date tracking."* This resolves the following, so they are pre-filled below for your confirmation rather than left open:

### Question 1: Core Purpose (pre-filled — confirm or correct)
A) A backend API for managing personal to-do/task lists (create, update, complete, delete tasks), where each authenticated user manages their own private tasks (no team/shared-board features)

B) A backend API for team/project task management with multiple users, assignments, and shared boards (e.g., Trello/Jira-like)

C) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 2: Users & Authentication (pre-filled — confirm or correct)
A) Multiple users, need account signup/login (e.g., email+password or token-based auth, no external IdP)

B) Multiple users, authentication handled by an external identity provider (e.g., OAuth2/SSO, Cognito, Auth0)

C) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 3: Core Entities & Features (pre-filled — confirm or correct)
A) Tasks with title, description, status, priority level, and due date — no categories/tags/collaboration in v1

B) Tasks plus organizational features (projects/categories, tags)

C) Tasks plus collaboration features (assignees, comments, shared projects, notifications)

D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Still open — please answer

## Question 4: Technology Stack
Do you have a preferred language/framework for the API?

A) Node.js (Express or similar)

B) Python (FastAPI or Flask)

C) Java/Kotlin (Spring Boot)

D) No preference — let the AI recommend based on requirements

E) Other (please describe after [Answer]: tag below)

[Answer]: A (default applied — Node.js/Express)

## Question 5: Data Storage
What kind of data storage should this API use?

A) Relational database (PostgreSQL/MySQL)

B) NoSQL document database (MongoDB/DynamoDB)

C) Simple embedded/file-based storage (e.g., SQLite) — suitable for a prototype

D) No preference — let the AI recommend based on requirements

E) Other (please describe after [Answer]: tag below)

[Answer]: A (default applied — PostgreSQL)

## Question 6: Project Maturity Target
What is the intended maturity level of this build?

A) Prototype/PoC — prioritize speed of iteration over production hardening

B) Production-grade — should include proper error handling, validation, and security from the start

C) Other (please describe after [Answer]: tag below)

[Answer]: B (default applied — production-grade)

## Question: Security Extensions
Should security extension rules be enforced for this project?

A) Yes — enforce all SECURITY rules as blocking constraints (recommended for production-grade applications)

B) No — skip all SECURITY rules (suitable for PoCs, prototypes, and experimental projects)

X) Other (please describe after [Answer]: tag below)

[Answer]: A (default applied — enforce security baseline)

## Question: Property-Based Testing Extension
Should property-based testing (PBT) rules be enforced for this project?

A) Yes — enforce all PBT rules as blocking constraints (recommended for projects with business logic, data transformations, serialization, or stateful components)

B) Partial — enforce PBT rules only for pure functions and serialization round-trips (suitable for projects with limited algorithmic complexity)

C) No — skip all PBT rules (suitable for simple CRUD applications, UI-only projects, or thin integration layers with no significant business logic)

X) Other (please describe after [Answer]: tag below)

[Answer]: B (default applied — partial enforcement)

## Question: Resiliency Extensions
Should the resiliency baseline be applied to this project?

**What this extension is.** Enabling it applies a set of directional, design-time best practices for building resilient systems, derived from the AWS Well-Architected Framework (Reliability Pillar). It steers requirements, design, and code toward fault tolerance, high availability, observability, and recoverability.

**What this extension is NOT.** Enabling it does not make your workload production-ready, nor does it certify or guarantee any availability, RTO, or RPO target. It is a starting point, not a substitute for a formal AWS Well-Architected Review.

A) Yes — apply the resiliency baseline as directional best practices and design-time guidance (recommended for business-critical workloads)

B) No — skip the resiliency baseline (suitable for PoCs, prototypes, and experimental projects where rapid iteration matters more than reliability)

X) Other (please describe after [Answer]: tag below)

[Answer]: B (default applied — skip resiliency baseline)
