# task-manager-api

A REST API for personal task management with authentication, task CRUD, priority levels, and due date tracking.

## Quick Start

```bash
cp .env.example .env
# edit .env with real values, especially JWT_SECRET

npm install
npm run prisma:migrate
npm run dev
```

The API listens on `http://localhost:3000` by default (see `PORT` in `.env`).

## Running with Docker (local development)

```bash
docker compose up --build
```

This starts the API and a PostgreSQL container together. See `docker-compose.yml`.

## Testing

```bash
npm test
```

See `aidlc-docs/construction/build-and-test/` for full build, unit, integration, and property-based test execution instructions.

## Tech Stack

Node.js, Express, TypeScript, Prisma (PostgreSQL), JWT, bcrypt, Zod, Pino, Jest, fast-check. Full rationale in `aidlc-docs/construction/task-manager-api/nfr-requirements/tech-stack-decisions.md`.

## API Documentation

See `aidlc-docs/construction/task-manager-api/code/api-documentation.md` for the full endpoint reference.
