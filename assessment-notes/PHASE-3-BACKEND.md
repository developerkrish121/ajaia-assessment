# Phase 3 — Backend, Persistence & Authorization

## 1. Objective

Phase 3 implemented the backend and persistence layer required for the Ajaia collaborative document editor.

The goal was to establish a secure, persistent REST API that supports:

- Demo authentication
- Document creation and retrieval
- Document updates and renaming
- Rich-text document persistence
- `.txt` and `.md` imports
- Document sharing
- Server-side access control
- Validation and structured errors
- Automated integration testing

The implementation intentionally remained focused on the MVP scope defined during Phase 1 and Phase 2.

---

## 2. Architecture

The backend uses:

- Node.js
- Express
- PostgreSQL
- JWT
- pg
- Multer
- Vitest
- Supertest

The backend is implemented as a single Express service.

High-level architecture:

```text
React + Vite Frontend
        |
        | REST API
        v
Express Backend
        |
        +---- JWT Authentication
        |
        +---- Document Services
        |
        +---- Sharing / Authorization
        |
        +---- File Import
        |
        v
Neon PostgreSQL

The backend remains the source of truth for authentication and document authorization.

3. Database

The application uses Neon PostgreSQL for persistent storage.

The existing migration:

backend/src/db/migrations/001_initial_schema.sql

defines the required tables.

Users

Stores the seeded demo users.

Fields:

id
name
email
created_at

The email field is unique.

Documents

Stores document metadata and rich-text content.

Fields:

id
title
content
owner_id
created_at
updated_at

The content field uses PostgreSQL JSONB so that the native Tiptap/ProseMirror document structure can be persisted without converting it to HTML.

Document Shares

Stores explicit document access grants.

Fields:

id
document_id
user_id
permission
created_at

A unique constraint prevents duplicate document/user shares.

The current MVP uses:

permission = editor
4. Database Setup

The database migration was applied successfully with:

npm run migrate --prefix backend

The migration is idempotent and can safely be executed again.

Demo users were seeded with:

npm run seed --prefix backend

The seed operation is also idempotent.

5. Authentication

Phase 3 implements demo authentication using JWT.

The login flow is intentionally lightweight because the assessment does not require production authentication.

The client submits a known seeded user's email:

POST /api/auth/demo-login

The server:

Validates the email.
Finds the corresponding seeded user.
Creates a signed JWT.
Returns the token and user information.

Protected requests use:

Authorization: Bearer <token>

The server derives the current user from the JWT.

The backend does not trust a client-provided user ID for authorization.

6. Authentication Endpoints
POST /api/auth/demo-login

Starts a demo session.

Request:

{
  "email": "demo@example.com"
}

Response includes:

signed JWT
authenticated user

Only seeded demo users are accepted.

GET /api/auth/me

Returns the authenticated user associated with the supplied JWT.

This endpoint is used to restore and validate the frontend session.

7. Document API
GET /api/documents

Returns documents available to the authenticated user.

The response separates:

owned
shared

Owned documents are documents where the current user is the owner.

Shared documents are documents where the current user has an explicit document_shares record.

POST /api/documents

Creates a new document owned by the authenticated user.

Request:

{
  "title": "Project Notes",
  "content": {
    "type": "doc",
    "content": []
  }
}

The title is validated server-side.

The document owner is always derived from the authenticated JWT.

GET /api/documents/:id

Retrieves a document.

Access is allowed when:

the authenticated user owns the document, or
the authenticated user has an explicit share

Otherwise the API returns:

403 Forbidden

A missing document returns:

404 Not Found
PATCH /api/documents/:id

Updates an existing document.

Supported fields include:

title
content

Both owners and shared editors can update the document according to the current MVP permission model.

The backend validates the document content before persisting it.

8. Rich-Text Content Validation

Documents are stored using the Tiptap/ProseMirror JSON document structure.

The backend validates the expected structure before persistence.

This allows the frontend editor to preserve:

paragraphs
headings
formatting marks
lists
other supported editor structure

The backend does not persist the editor as an HTML string.

9. File Import

Phase 3 implements document import using multipart uploads.

The endpoint is:

POST /api/documents/import

Supported formats:

.txt
.md

The original uploaded file is not retained.

Instead:

Uploaded file
      ↓
Validate extension/size
      ↓
Convert content
      ↓
Create document
      ↓
Store editor JSON in PostgreSQL
Upload Limit

The MVP limits imports to:

5 MB

This is intentionally sufficient for text and Markdown documents while preventing unnecessarily large in-memory uploads.

10. TXT Import

Plain-text files are converted into paragraph nodes.

Example:

First paragraph.

Second paragraph.

becomes an editor document containing separate paragraph nodes.

The imported result can then be opened and edited through the browser editor.

11. Markdown Import

The MVP includes a deliberately limited Markdown converter.

Supported Markdown structures include:

headings
paragraphs
bullet lists
numbered lists

The implementation intentionally avoids adding a large Markdown parsing dependency for this limited assessment scope.

The frontend does not perform a second Markdown conversion.

The backend is responsible for converting the uploaded Markdown into editor-compatible JSON.

12. Sharing

Documents can be shared by the owner with another seeded demo user.

GET /api/documents/:id/shares

Returns collaborators for a document.

This operation is owner-only.

POST /api/documents/:id/shares

Creates a share.

Request:

{
  "email": "demo-user@example.com"
}

The recipient must be a valid seeded user.

The current MVP grants:

editor

permission.

Duplicate shares are rejected through validation and database constraints.

13. Authorization Model

The authorization model is intentionally simple and centralized.

Owner

The document owner can:

read
update
rename
share
list collaborators
Shared Editor

A shared editor can:

read
update
rename

A shared editor cannot:

share the document
list collaborators through owner-only operations
Unrelated User

An authenticated user without ownership or an explicit share receives:

403 Forbidden

They cannot:

read
update
share
access the document through the API
14. Centralized Access Control

Document authorization is centralized in:

backend/src/services/documentAccess.js

This avoids duplicating access-control logic across individual controllers.

The service determines whether the authenticated user is:

owner
shared editor
unauthorized

This makes the authorization behavior easier to maintain and test.

15. API Error Handling

The backend returns structured errors rather than exposing internal stack traces.

Important status codes include:

400 — Invalid request / validation failure
401 — Missing or invalid authentication
403 — Authenticated but unauthorized
404 — Resource not found
413 — Uploaded file exceeds the allowed limit
500 — Unexpected server error

The frontend can therefore display meaningful user-facing messages without depending on backend implementation details.

16. Tests

Phase 3 added backend integration coverage.

The main integration test verifies the complete document-sharing authorization flow.

It covers:

Login as the document owner.
Retrieve the authenticated user.
Create a document.
Share the document with the second demo user.
Login as the shared user.
Retrieve the shared document.
Update the shared document.
Verify an unrelated user receives 403.
Verify blank titles are rejected.
Verify unsupported file types are rejected.
Verify .txt import.
Verify .md import.

The backend health test also remains in the suite.

Final Phase 3 verification:

Test Files  2 passed (2)
Tests       2 passed (2)
17. Manual API Verification

Manual smoke verification was also performed.

Verified responses:

Health:          200
Create document: 201
Share:           201
Shared read:     200
Shared update:   200

This confirmed that the core backend flow works against the hosted PostgreSQL database.

18. Problems Encountered
PostgreSQL Connection

Initially, the project did not have a working database connection.

A hosted Neon PostgreSQL database was subsequently configured.

After configuration:

Migration          → PASS
Seed               → PASS
Integration tests  → PASS
Remote Database Test Duration

The first integration test execution exceeded Vitest's default five-second timeout because it interacts with the remote PostgreSQL database.

The integration flow was consolidated into a sequential test with an appropriate timeout.

The final test passed successfully.

PostgreSQL SSL Warning

The PostgreSQL driver reports an SSL-mode compatibility warning for the current connection string.

The warning does not prevent:

migration
seeding
database queries
integration tests

from succeeding.

It was therefore not treated as a Phase 3 blocker.

19. Human Engineering Decisions

The following decisions were made intentionally rather than blindly following generated implementation suggestions.

Existing Schema Preserved

The existing Phase 2 schema was sufficient for Phase 3.

No additional migration was introduced.

In-Memory File Import

Multer uses bounded in-memory storage because:

files are small
only .txt and .md are supported
original files do not need to be retained
imported content is immediately transformed into editor JSON
5 MB Upload Limit

A 5 MB limit provides sufficient capacity for the intended text/Markdown workflow while reducing unnecessary memory usage.

Limited Markdown Support

A small Markdown converter was preferred over introducing a large parsing dependency because the assessment only requires a focused MVP import workflow.

Server-Side Authorization

Authorization is enforced on the server rather than relying on frontend visibility.

This ensures that hiding a document in the UI cannot bypass access control.

Demo Authentication

A lightweight seeded-user JWT flow was retained because the assessment explicitly permits simulated authentication.

Production OAuth and account management were intentionally excluded.

20. Scope Cuts

The following features were intentionally deferred:

Real-time collaboration
WebSockets
Comments
Suggestion mode
Version history
Export
DOCX support
PDF support
OAuth
Enterprise roles
Notifications
Search
Production authentication
Microservices
Containers

These features were excluded to preserve the assessment timebox and focus on the required product flow.

21. Environment Configuration

The backend uses environment variables for sensitive configuration.

Example:

DATABASE_URL=
JWT_SECRET=
CORS_ORIGIN=http://localhost:5173
PORT=3000

The actual .env file is intentionally excluded from Git.

Only:

backend/.env.example

is tracked.

No database credentials or JWT secrets are committed.

22. Running the Backend

Install dependencies:

npm install --prefix backend

Run migration:

npm run migrate --prefix backend

Seed demo users:

npm run seed --prefix backend

Run tests:

npm test --prefix backend

Start the development server:

npm run dev --prefix backend

The API runs on:

http://localhost:3000
23. Phase 3 Definition of Done

Phase 3 is considered complete because:

PostgreSQL persistence works.
Database migration succeeds.
Demo users are seeded.
JWT authentication works.
Protected APIs derive identity from the JWT.
Documents can be created and retrieved.
Documents can be updated and renamed.
Rich-text JSON is persisted.
.txt import works.
.md import works.
Sharing works.
Shared users can access shared documents.
Shared editors can update documents.
Unauthorized users receive 403.
Validation errors are handled.
Upload size is bounded.
Backend integration tests pass.
No secrets are committed.
The backend runs successfully on the local development server.