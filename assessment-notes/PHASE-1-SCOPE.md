# Ajaia AI-Native Assessment

## Phase 1 — Understand, Inspect & Scope

**Role:** Full Stack Product Engineer
**Candidate:** Krishna Bansal
**AI Tool:** Codex
**Phase Status:** ✅ Approved

---

## 1. Environment Inspection

### Workspace

* Workspace was initially empty with **0 files**.
* No existing frontend, backend, database, test, deployment configuration, or `package.json` was present.
* No existing project conventions needed to be preserved.

### Available Tooling

| Tool        | Version / Status |
| ----------- | ---------------- |
| Node.js     | `22.13.0`        |
| npm         | `10.9.2`         |
| Python      | `3.13.1`         |
| Git         | `2.45.1`         |
| npx         | Available        |
| MongoDB CLI | Not installed    |
| SQLite CLI  | Not installed    |
| Docker      | Not installed    |

### Git

* Directory was initially not a Git repository.
* Global Git identity was already configured for Krishna Bansal.
* Git was initialized during Phase 2.

---

## 2. Requirements Matrix

| Requirement       | MVP Implementation                         | Priority | Acceptance Criteria                                                  | Risk                          |
| ----------------- | ------------------------------------------ | -------- | -------------------------------------------------------------------- | ----------------------------- |
| Demo login        | Two seeded demo users                      | Must     | User can enter the application as either account                     | Not production authentication |
| Documents         | Create, rename, edit, save, reopen         | Must     | Changes survive refresh and login changes                            | Save-state UX                 |
| Rich text         | Tiptap editor with toolbar                 | Must     | Bold, italic, underline, headings, bullet/ordered lists work         | Editor JSON handling          |
| File import       | `.txt` and `.md` upload creates a document | Must     | Unsupported files rejected; imported content remains editable        | Markdown conversion           |
| Sharing           | Owner shares by demo-user email            | Must     | Recipient can see/open shared document; unauthorized user cannot     | Authorization gaps            |
| Persistence       | PostgreSQL                                 | Must     | Users, documents, editor JSON, shares and timestamps persist         | Hosted DB setup               |
| Validation/errors | Client + server validation                 | Must     | Invalid titles, files and shares produce useful errors               | API consistency               |
| Automated test    | Access-control business test               | Must     | Shared user allowed; unrelated user denied                           | Test setup time               |
| Deployment        | Hosted frontend, API and database          | Must     | Reviewer-accessible live URL works                                   | Free-tier limitations         |
| Documentation     | README + architecture + AI workflow        | Must     | Setup, architecture, testing, deployment and AI decisions documented | Time pressure                 |

### Optional Stretch Features

These will only be considered after all mandatory requirements are complete:

* Unsaved-change warning
* Document search
* Responsive UI polish
* Delete/archive documents
* Editor keyboard shortcuts

---

## 3. MVP Scope

The MVP focuses on one complete end-to-end product flow:

```text
Demo Login
    ↓
Dashboard
    ↓
Create / Import Document
    ↓
Rich-Text Editing
    ↓
Save
    ↓
Refresh / Reopen
    ↓
Share With Another User
    ↓
Second User Logs In
    ↓
Shared Document Appears
    ↓
Second User Opens Document
```

### MVP Assumptions

* Two seeded users are sufficient for demonstrating sharing.
* Sharing grants editor access by default.
* Each document has one owner.
* Uploaded files are imported as document content and do not need to remain available as downloadable originals.

---

## 4. Intentional Scope Cuts

To protect the timebox and prioritize the core product, the following are intentionally excluded:

* Real-time collaboration
* WebSocket synchronization
* Comments
* Version history
* OAuth
* Enterprise roles
* Notifications
* PDF support
* DOCX support
* Document export
* Microservices
* Containers
* Production-grade authentication

These features may be considered future enhancements but are not part of the MVP.

---

## 5. Recommended Architecture

### Frontend

* React
* Vite
* React Router
* Tiptap for rich-text editing

### Backend

* Node.js
* Express
* REST API
* Single backend service

### Database

* Hosted PostgreSQL
* JSONB for Tiptap/ProseMirror document content
* Database migrations
* Relational ownership and sharing model

### Authentication

A lightweight demo authentication flow will be used:

* Two seeded users
* Demo-user selection
* Signed session/token
* Server derives the current user from the token
* Client-supplied user IDs are not trusted for authorization
* No passwords, registration or OAuth

### Document Storage

Tiptap/ProseMirror JSON will be stored in PostgreSQL `JSONB`.

This preserves:

* Formatting
* Headings
* Lists
* Document structure

### File Import

The application will support:

* `.txt`
* `.md`

The flow will be:

```text
Upload File
    ↓
Validate Extension / Size
    ↓
Extract Content
    ↓
Convert to Editor JSON
    ↓
Create Document
    ↓
Open in Editor
```

### Sharing

Sharing will use a relational join table.

Access will be granted when:

```text
Current User = Document Owner
        OR
Current User has explicit DocumentShare
```

All document access checks will happen server-side.

### Deployment

The proposed deployment architecture is:

```text
┌─────────────────────┐
│      Vercel         │
│ React + Vite        │
└─────────┬───────────┘
          │ HTTPS
          ↓
┌─────────────────────┐
│      Render         │
│ Node + Express API  │
└─────────┬───────────┘
          │
          ↓
┌─────────────────────┐
│ Managed PostgreSQL  │
│ Persistent Storage  │
└─────────────────────┘
```

Environment variables will be used for database credentials, JWT secrets, CORS configuration and API URLs.

---

## 6. Data Model

### User

| Field       | Purpose                       |
| ----------- | ----------------------------- |
| `id`        | Unique user identifier        |
| `name`      | Display name                  |
| `email`     | Unique login/share identifier |
| `createdAt` | Creation timestamp            |

### Document

| Field       | Purpose                                 |
| ----------- | --------------------------------------- |
| `id`        | Unique document identifier              |
| `title`     | Document title                          |
| `content`   | Tiptap/ProseMirror JSON stored as JSONB |
| `ownerId`   | Document owner                          |
| `createdAt` | Creation timestamp                      |
| `updatedAt` | Last modification timestamp             |

### DocumentShare

| Field        | Purpose                 |
| ------------ | ----------------------- |
| `id`         | Unique share identifier |
| `documentId` | Shared document         |
| `userId`     | Recipient               |
| `permission` | Initial value: `editor` |
| `createdAt`  | Sharing timestamp       |

A unique constraint will exist on:

```text
(documentId, userId)
```

Ownership is represented by `Document.ownerId`.

A user can access a document only when they are:

1. The document owner, or
2. An explicitly shared user.

---

## 7. API Contract

| Method  | Route                       | Purpose                     | Authorization       |
| ------- | --------------------------- | --------------------------- | ------------------- |
| `POST`  | `/api/auth/demo-login`      | Start demo session          | Known seeded email  |
| `GET`   | `/api/auth/me`              | Restore current session     | Signed token        |
| `GET`   | `/api/documents`            | List owned/shared documents | Signed token        |
| `POST`  | `/api/documents`            | Create document             | Signed token        |
| `GET`   | `/api/documents/:id`        | Open document               | Owner/shared user   |
| `PATCH` | `/api/documents/:id`        | Rename/save document        | Owner/shared editor |
| `POST`  | `/api/documents/import`     | Import `.txt`/`.md`         | Signed token        |
| `GET`   | `/api/documents/:id/shares` | List collaborators          | Owner               |
| `POST`  | `/api/documents/:id/shares` | Share document              | Owner               |

---

## 8. Frontend Structure

### Login

Purpose:

* Select one of the seeded demo users.
* Establish the lightweight session.
* Navigate to the dashboard.

### Dashboard

Two clearly separated sections:

```text
My Documents

Shared With Me
```

Actions:

* Create document
* Import `.txt` / `.md`
* Open document

### Editor

The editor will include:

* Document title
* Tiptap rich-text editor
* Bold
* Italic
* Underline
* Headings
* Bullet list
* Numbered list
* Save state
* Share action

### Share Dialog

The user can:

* Enter another demo user's email
* Share the document
* View existing collaborators
* Receive clear validation/error messages

### Import UI

The UI will clearly communicate:

> Supported file types: `.txt`, `.md`

Unsupported file types will be rejected with a useful error.

---

## 9. Testing Strategy

The most valuable automated test is the **sharing authorization test**.

### Test Flow

```text
1. Create document as Krishna
2. Share document with Demo User
3. Authenticate as Demo User
4. Verify Demo User can retrieve the document
5. Verify Demo User can update the document
6. Authenticate as an unrelated/non-shared user
7. Verify access returns HTTP 403
```

Additional validation tests may be added if time permits:

* Unsupported file type
* Blank document title
* Invalid share recipient

The final README will include the command used to run the test suite.

---

## 10. Deployment Plan

### Step 1 — Repository

* Initialize Git.
* Publish the repository.

### Step 2 — Database

* Provision managed PostgreSQL.
* Apply migrations.
* Seed demo users.

### Step 3 — Backend

Deploy Express API with:

```text
DATABASE_URL
JWT_SECRET
CORS_ORIGIN
```

### Step 4 — Frontend

Deploy Vite application with:

```text
VITE_API_BASE_URL
```

### Step 5 — CORS

Configure the backend to allow:

* Local development origin
* Production Vercel origin

### Step 6 — Production Verification

Perform the complete reviewer flow against the deployed application before submission.

---

## 11. Implementation Phases

| Phase                             | Goal                       | Main Work                                                 | Definition of Done                     |
| --------------------------------- | -------------------------- | --------------------------------------------------------- | -------------------------------------- |
| **1. Planning & Inspection**      | Understand constraints     | Requirements, scope, architecture decisions               | Scope approved                         |
| **2. Foundation**                 | Establish project base     | Frontend/backend scaffold, schema, migrations, seed users | Runnable foundation                    |
| **3. Backend & Persistence**      | Build secure core behavior | Auth, documents, import, sharing, authorization           | REST API works and access checks pass  |
| **4. Frontend & Editor**          | Complete user experience   | Login, dashboard, editor, import, sharing                 | Core workflow works locally            |
| **5. Integration & Testing**      | Stabilize MVP              | Integration, validation, error states, manual QA          | End-to-end flow verified               |
| **6. Deployment & Documentation** | Make product reviewable    | Deploy, README, architecture, AI workflow                 | Live product + documentation           |
| **7. Walkthrough & Submission**   | Deliver assessment         | Video, final checks, submission package                   | Every mandatory criterion demonstrable |

---

## 12. AI-Native Workflow

The working methodology will be:

```text
Understand
    ↓
Decompose
    ↓
Ask AI for Options
    ↓
Human Makes Decision
    ↓
AI Implements Bounded Task
    ↓
Human Runs & Inspects
    ↓
AI Reviews / Diagnoses
    ↓
Human Verifies
    ↓
Iterate
    ↓
Document Decisions
```

### AI Responsibilities

AI will be used for:

* Requirement decomposition
* Architecture alternatives
* Bounded implementation tasks
* Test generation
* Debugging assistance
* Code review
* Documentation assistance

### Human Responsibilities

Final responsibility remains with the candidate for:

* Product scope
* Architecture choices
* Tradeoffs
* Security decisions
* Code acceptance/rejection
* Test verification
* UX quality
* Deployment validation

AI-generated output will **not** be accepted without inspection and verification.

---

## 13. Risks & Mitigations

### Deployment limitations

**Risk:** Free-tier infrastructure may introduce cold starts or availability limitations.

**Mitigation:** Test the deployed application before submission and document any relevant limitations.

### Rich-text complexity

**Risk:** Editor behavior can consume significant implementation time.

**Mitigation:** Implement only the required Tiptap extensions and store native editor JSON.

### Authorization mistakes

**Risk:** Shared documents could accidentally become accessible to unrelated users.

**Mitigation:** Centralize server-side access checks and test owner/shared/unauthorized cases.

### File import

**Risk:** Markdown conversion can introduce unnecessary complexity.

**Mitigation:** Keep `.txt` and `.md` support intentionally limited and communicate supported formats clearly.

### Timebox

**Risk:** Spending too much time on optional features could leave mandatory functionality incomplete.

**Mitigation:** No stretch work until the mandatory MVP, tests, deployment and documentation are complete.

### Empty starting repository

**Risk:** No existing infrastructure or conventions are available.

**Mitigation:** Bootstrap only the minimum tooling required for the approved architecture.

---

## 14. Definition of Done

The MVP is considered complete when the deployed application allows each seeded user to:

1. Log in.
2. Create or import a document.
3. Edit rich-text content.
4. Apply the required formatting.
5. Save the document.
6. Refresh and reopen it with content intact.
7. Share it with the other seeded user.
8. Access the shared document from the second user's account.

Additionally:

* Invalid input is handled clearly.
* Server-side authorization is enforced.
* An automated sharing/access-control test passes.
* The application is deployed and accessible to reviewers.
* Local setup instructions are documented.
* Architecture decisions are documented.
* AI usage and human decisions are documented.
* Submission materials are complete.

---

## Phase 1 Decision Summary

### Product Decision

Build a **focused collaborative document editor**, rather than attempting to recreate Google Docs.

### Scope Decision

Prioritize:

**Documents → Rich Text → Persistence → Import → Sharing**

over advanced collaboration features.

### Technical Decision

Use:

**React + Vite + Tiptap + Node/Express + PostgreSQL**

with a lightweight seeded-user authentication flow.

### AI Decision

Use AI extensively for acceleration, but keep **product judgment, verification, testing and final decisions human-controlled**.

### Current Status

**Phase 1:** ✅ Approved
**Phase 2:** ⏳ Next
