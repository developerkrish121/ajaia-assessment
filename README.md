# Ajaia collaborative editor

Foundation for a lightweight collaborative document editor assessment. Phase 2 establishes the React frontend, Express API, PostgreSQL migrations, seeded demo identities, and authentication foundation. Document CRUD, sharing workflows, file import, and the rich-text editor are intentionally deferred.

## Stack

- Frontend: React, Vite, React Router
- Backend: Node.js, Express
- Database: PostgreSQL (`JSONB` document content)
- Authentication: signed JWT tokens for two seeded demo users
- Tests: Vitest and Supertest

## Folder structure

```text
frontend/    React/Vite application
backend/     Express API, SQL migrations, seed script, and tests
```

## Prerequisites

- Node.js 22+
- npm 10+
- A PostgreSQL database

## Environment variables

Copy `backend/.env.example` to `backend/.env` and fill in:

- `DATABASE_URL` – PostgreSQL connection string
- `JWT_SECRET` – long, private signing secret
- `CORS_ORIGIN` – frontend origin, for example `http://localhost:5173`
- `PORT` – optional API port (defaults to `3000`)

Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL` to the API base URL, for example `http://localhost:3000/api`.

## Install

```bash
npm install --prefix frontend
npm install --prefix backend
```

## Database commands

```bash
npm run migrate --prefix backend
npm run seed --prefix backend
```

The seed is idempotent and creates/updates only these demo accounts: `krishna@example.com` and `demo@example.com`.

## Development

Run these in separate terminals:

```bash
npm run dev --prefix backend
npm run dev --prefix frontend
```

The placeholder frontend routes are `/login`, `/`, and `/documents/:id`.

## Test

```bash
npm test --prefix backend
```

