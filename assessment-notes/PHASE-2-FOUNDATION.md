# Ajaia AI-Native Assessment

## Phase 2 — Project Foundation & Architecture

**Role:** Full Stack Product Engineer
**Candidate:** Krishna Bansal
**AI Tool:** Codex
**Phase Status:** ✅ Completed
**Phase Focus:** Project foundation, database schema, authentication foundation, testing setup

---

## 1. Phase Objective

The objective of Phase 2 was to establish the minimum technical foundation required for the application before implementing document management, rich-text editing, file import, and sharing.

The phase intentionally focused on:

* Project scaffolding
* Frontend and backend separation
* Database schema
* Database migration infrastructure
* Seed users
* Authentication foundation
* Environment configuration
* Testing foundation
* Basic health verification

No complete product functionality was implemented during this phase.

---

## 2. Files Created

### Root

```text
.gitignore
README.md
```

### Frontend

A React/Vite application was initialized under:

```text
frontend/
```

The frontend includes:

* React/Vite configuration
* React Router
* Basic application entry point
* Environment configuration
* Placeholder routes
* Initial styling

Placeholder routes were created for:

```text
/login
/
/documents/:id
```

These routes are intentionally placeholders and will be implemented during the frontend phase.

### Backend

A Node.js/Express application was initialized under:

```text
backend/
```

The backend includes:

* Express application
* API configuration
* JWT authentication foundation
* PostgreSQL database client
* Migration runner
* Idempotent seed script
* Health route
* Automated test setup

---

## 3. Project Structure

The foundation follows a simple frontend/backend separation:

```text
Ajaija Assessment/
│
├── frontend/
│   ├── ...
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── ...
│   │   └── db/
│   ├── tests/
│   └── package.json
│
├── README.md
└── .gitignore
```

The structure intentionally avoids unnecessary services or infrastructure.

---

## 4. Dependencies Added

### Frontend

```text
react
react-dom
react-router-dom
vite
@vitejs/plugin-react
```

These provide:

* React application runtime
* Client-side routing
* Vite development/build tooling

Tiptap was intentionally **not installed during this phase** because rich-text editor implementation is part of the later frontend phase.

### Backend

```text
express
cors
dotenv
pg
jsonwebtoken
vitest
supertest
```

These provide:

* Express REST API
* CORS handling
* Environment configuration
* PostgreSQL connectivity
* JWT authentication
* Automated testing
* HTTP/API testing

---

## 5. Database Foundation

A PostgreSQL migration was created:

```text
backend/src/db/migrations/001_initial_schema.sql
```

The initial schema contains three core entities.

### Users

```text
users
├── id
├── name
├── email
└── created_at
```

The email field is unique.

### Documents

```text
documents
├── id
├── title
├── content (JSONB)
├── owner_id
├── created_at
└── updated_at
```

`owner_id` references the owning user.

The document `content` field uses PostgreSQL `JSONB` so that the later Tiptap editor can persist structured document content without flattening rich-text formatting into plain text.

### Document Shares

```text
document_shares
├── id
├── document_id
├── user_id
├── permission
└── created_at
```

The initial permission is:

```text
editor
```

A unique constraint exists on:

```text
(document_id, user_id)
```

This prevents duplicate sharing relationships.

### Indexing & Constraints

The schema includes:

* Owner indexes
* Updated-time indexes
* Shared-user indexes
* Foreign-key relationships
* Unique email constraint
* Unique document/user share constraint

Shares cascade when their associated document is deleted.

Users are protected from accidental deletion while referenced by documents.

---

## 6. Demo User Foundation

The application uses two seeded demo users:

```text
Krishna Bansal
krishna@example.com
```

and:

```text
Demo User
demo@example.com
```

The seed process is designed to be **idempotent**, allowing it to be run repeatedly without creating duplicate users.

No password system was introduced because production authentication is intentionally outside the assessment MVP.

---

## 7. Authentication Foundation

A lightweight JWT-based authentication foundation was implemented.

### Demo Login

```http
POST /api/auth/demo-login
```

The endpoint:

1. Receives a demo-user email.
2. Validates that the email belongs to an approved seeded account.
3. Retrieves the corresponding user.
4. Generates a signed JWT.
5. Returns the token and user information.

### Authentication Middleware

JWT middleware was also prepared for future protected routes.

The intended security model is:

```text
Client Request
      ↓
JWT
      ↓
Authentication Middleware
      ↓
Current User Identity
      ↓
Protected Route
```

The server will derive the current user from the signed token rather than trusting a user ID supplied by the client.

Document-level authorization will be implemented in Phase 3.

---

## 8. Environment Configuration

### Backend

The backend uses environment variables for:

```text
DATABASE_URL=
JWT_SECRET=
CORS_ORIGIN=http://localhost:5173
PORT=3000
```

### Frontend

The frontend uses:

```text
VITE_API_BASE_URL=http://localhost:3000/api
```

Example environment files are included.

Real credentials and secrets are not committed to source control.

---

## 9. Git Configuration

Git was initialized for the project.

The `.gitignore` excludes:

* `node_modules`
* Build output
* `.env` files
* Other generated/local artifacts

The purpose is to prevent secrets and generated files from being accidentally committed.

---

## 10. API Endpoints Implemented

Only the endpoints required for the foundation were implemented.

### Health Check

```http
GET /api/health
```

Returns:

```json
{
  "status": "ok"
}
```

### Demo Login

```http
POST /api/auth/demo-login
```

Returns a signed token and authenticated user information for an approved demo account.

### Not Yet Implemented

The following are intentionally deferred to Phase 3:

```text
GET    /api/documents
POST   /api/documents
GET    /api/documents/:id
PATCH  /api/documents/:id
POST   /api/documents/import
GET    /api/documents/:id/shares
POST   /api/documents/:id/shares
```

This keeps Phase 2 focused on infrastructure rather than prematurely implementing product behavior.

---

## 11. Testing Foundation

The backend testing environment was established using:

```text
Vitest
Supertest
```

A basic health endpoint test was implemented.

### Verified Test

```text
GET /api/health
Expected: HTTP success
Result: Passed
```

The more meaningful business test covering document sharing and authorization will be implemented during Phase 5 after the document and sharing APIs exist.

---

## 12. Verification Performed

The following checks were completed successfully.

### Backend

* Backend started successfully.
* Health endpoint returned:

```json
{
  "status": "ok"
}
```

### Frontend

The frontend development server responded successfully for:

```text
/login
/
/documents/foundation-check
```

### Production Build

The frontend production build completed successfully.

### Automated Test

Backend health test:

```text
1/1 passing
```

### Git

Git repository was initialized successfully and generated files/secrets are excluded through `.gitignore`.

---

## 13. Database Limitation

No PostgreSQL connection was available during Phase 2.

Additionally:

* PostgreSQL is not installed locally.
* No `DATABASE_URL` was available.

Therefore:

```text
npm run migrate --prefix backend
npm run seed --prefix backend
```

correctly stop with:

```text
DATABASE_URL is required to run migrations or seed users.
```

This is an environment configuration limitation rather than an application implementation failure.

The database migration and seed infrastructure are ready to be exercised once a PostgreSQL connection is provided.

---

## 14. Human Decisions in Phase 2

The implementation was based on the approved Phase 1 architecture.

Important human-controlled decisions included:

### Decision 1 — Keep the architecture simple

A single React frontend and single Express backend were chosen instead of introducing microservices.

**Reason:** The assessment rewards practical delivery within a strict timebox.

### Decision 2 — Use PostgreSQL

PostgreSQL was selected for:

* Relational ownership
* Sharing relationships
* Database constraints
* JSONB support for rich-text document structure

### Decision 3 — Defer Tiptap

Tiptap was intentionally not installed or implemented in Phase 2.

**Reason:** Rich-text editing belongs to the frontend implementation phase and would unnecessarily expand the foundation phase.

### Decision 4 — Lightweight authentication

No passwords, registration or OAuth were introduced.

**Reason:** The assessment allows seeded/mock authentication and the primary objective is demonstrating document access and sharing logic.

---

## 15. AI Usage in Phase 2

Codex was used as the implementation assistant after the Phase 1 plan had been reviewed and approved.

### AI Responsibilities

Codex was used to:

* Bootstrap the project structure
* Configure React/Vite
* Configure Express
* Set up PostgreSQL access
* Create migrations
* Create seed infrastructure
* Implement JWT authentication foundation
* Configure testing
* Create the health endpoint
* Configure environment examples
* Set up Git-related project hygiene

### Human Responsibilities

The implementation was constrained by the approved Phase 1 decisions.

Human review remained responsible for:

* Confirming the architecture
* Confirming the scope
* Ensuring Phase 2 did not expand into product implementation
* Reviewing the generated project structure
* Checking the reported verification results
* Identifying the PostgreSQL configuration blocker
* Deciding that document functionality should remain deferred to Phase 3

The AI was used to accelerate execution rather than replace engineering decisions.

---

## 16. Phase 2 Definition of Done

| Requirement                | Status    |
| -------------------------- | --------- |
| Git repository initialized | ✅         |
| Frontend foundation        | ✅         |
| Backend foundation         | ✅         |
| PostgreSQL schema          | ✅         |
| Migration infrastructure   | ✅         |
| Seed infrastructure        | ✅         |
| Demo users defined         | ✅         |
| JWT foundation             | ✅         |
| Environment configuration  | ✅         |
| Health endpoint            | ✅         |
| Testing framework          | ✅         |
| Health test                | ✅         |
| Frontend build             | ✅         |
| Document CRUD              | ⏳ Phase 3 |
| Sharing                    | ⏳ Phase 3 |
| File import                | ⏳ Phase 3 |
| Tiptap editor              | ⏳ Phase 4 |
| Production deployment      | ⏳ Phase 6 |

---

## 17. Phase 2 Outcome

The project now has a clean technical foundation ready for feature implementation.

The foundation successfully establishes:

```text
React/Vite
     │
     │
     ▼
Express REST API
     │
     ├── JWT Authentication Foundation
     │
     └── PostgreSQL Access Layer
             │
             ├── Users
             ├── Documents
             └── Document Shares
```

The next phase can therefore focus entirely on **backend product behavior and persistence** rather than project setup.

---

## 18. Next Phase

### Phase 3 — Backend, Persistence & Authorization

Planned implementation:

* Demo login verification against PostgreSQL
* Document creation
* Document listing
* Document retrieval
* Document update/rename
* Document persistence
* Owner authorization
* Shared-user authorization
* Document sharing
* `.txt` / `.md` import
* Server-side validation
* Error handling
* Access-control tests

**Phase 2 Status: ✅ Complete**

**Next: Phase 3 — Backend & Persistence**
