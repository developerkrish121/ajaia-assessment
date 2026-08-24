# Phase 4B — Frontend Integration & Tiptap Editor

## 1. Objective

Phase 4B connected the Phase 4A frontend UI to the completed Phase 3 backend and transformed the static browser experience into a functional document-editing application.

The objective was to complete the core browser workflow:

```text
Demo Login
    ↓
Dashboard
    ↓
Create / Import Document
    ↓
Open Document
    ↓
Edit Rich Text
    ↓
Save
    ↓
Refresh / Reopen
    ↓
Share
    ↓
Second User Login
    ↓
Shared With Me
    ↓
Open / Edit Shared Document

Phase 4B focused on:

Real JWT authentication
Session restoration
Real document API integration
Tiptap rich-text editing
Document creation
Document loading
Document saving
Document renaming
TXT import
Markdown import
Document sharing
Collaborator loading
Loading and error states
Frontend/backend integration

The existing Phase 4A visual design and route structure were preserved.

2. Starting Point

Phase 4B started from the stable Phase 4A implementation and the completed Phase 3 backend.

Stable Git checkpoint before Phase 4B:

b895dba
Complete Phase 3 backend and Phase 4A frontend

At the beginning of Phase 4B:

Phase 1

Planning and requirements:

COMPLETE
Phase 2

Architecture, database schema, migrations and seeded users:

COMPLETE
Phase 3

Backend, persistence, authentication, authorization, import and sharing APIs:

COMPLETE
Phase 4A

Frontend UI foundation:

COMPLETE
Phase 4B

Frontend integration and editor functionality:

IMPLEMENTED IN THIS PHASE
3. Architecture

The completed application follows this architecture:

                    React + Vite
                         |
                         |
                  React Router
                         |
          +--------------+--------------+
          |              |              |
       Login         Dashboard       Editor
          |              |              |
          +--------------+--------------+
                         |
                    API Client
                         |
                    JWT Bearer
                         |
                         v
                   Express API
                         |
        +----------------+----------------+
        |                |                |
   Authentication    Documents       Sharing
        |                |                |
        +----------------+----------------+
                         |
                         v
                  Neon PostgreSQL

The frontend is responsible for:

User interaction
Editor state
Session presentation
API requests
Loading/error feedback

The backend remains responsible for:

Authentication
Authorization
Validation
Persistence
Document ownership
Sharing permissions

The database remains the persistent source of document data.

4. Frontend Technology

The frontend uses:

React
Vite
React Router
Tiptap

Tiptap is used as the rich-text editing layer.

The editor uses the same ProseMirror/Tiptap JSON structure expected by the Phase 3 backend.

The application does not convert documents to HTML for persistence.

5. Tiptap Integration

The static Phase 4A editor shell was replaced with a functional Tiptap editor.

The editor supports the required MVP formatting operations:

Bold
Italic
Underline
Headings
Bulleted lists
Numbered lists
Undo
Redo

The existing toolbar was preserved rather than replacing the UI with a new editor design.

The editor now:

Receives document JSON from the backend.
Initializes Tiptap with that JSON.
Displays the document content.
Allows formatting and editing.
Generates updated Tiptap JSON.
Sends the JSON to the backend for persistence.
6. Document Format

Documents are stored using native Tiptap/ProseMirror JSON.

Example structure:

{
  "type": "doc",
  "content": [
    {
      "type": "paragraph",
      "content": [
        {
          "type": "text",
          "text": "Hello world"
        }
      ]
    }
  ]
}

This format preserves the structure required for rich-text editing.

Using JSONB in PostgreSQL allows the application to preserve formatting without converting the document into a lossy plain-text representation.

7. API Client

The Phase 4A API placeholders were replaced with a centralized API client.

The API client is responsible for:

Base URL configuration
HTTP requests
Authorization headers
JSON requests
Multipart upload requests
Error normalization
JWT handling

The API client reads the backend URL from:

VITE_API_BASE_URL

The implementation keeps API communication centralized instead of duplicating fetch logic throughout individual components.

8. Authentication Integration

The frontend login flow was connected to:

POST /api/auth/demo-login

The user selects one of the seeded demo accounts.

On successful login:

The frontend sends the selected email.
The backend validates the demo user.
The backend returns a signed JWT.
The frontend stores the session token.
The frontend stores the authenticated user information.
The user is redirected to the dashboard.

The client does not determine authentication validity itself.

The backend remains authoritative.

9. Session Restoration

The frontend uses:

GET /api/auth/me

to restore and validate an existing session.

When the application starts:

Stored token
     ↓
GET /api/auth/me
     ↓
Valid token?
   /     \
 yes      no
 |         |
User       Clear session
 |         |
Dashboard  Login

Invalid or expired authentication results in the local session being cleared and the user being redirected to login.

10. Logout

A logout flow was added to the authenticated frontend.

Logout:

Clears the stored JWT.
Clears the current user/session state.
Prevents continued access to authenticated UI.
Redirects the user to /login.

The logout flow does not attempt to implement production server-side session invalidation because the MVP uses stateless JWT authentication.

11. Protected Routes

The application protects the authenticated document workflow.

Protected routes include:

/dashboard
/documents/:id

Unauthenticated users are redirected to:

/login

This prevents the application from presenting authenticated content without a valid session.

The backend still independently enforces authorization.

12. Dashboard Integration

The dashboard was connected to:

GET /api/documents

The frontend now receives real PostgreSQL-backed document data.

The dashboard separates:

My Documents
Shared With Me

The UI no longer relies on presentation-only document data for the functional workflow.

13. Dashboard Loading State

When the dashboard loads document data, the application presents a loading state.

The UI does not immediately display fake document data while waiting for the backend.

This prevents confusion between:

actual persisted documents
placeholder UI
14. Dashboard Empty State

If the backend returns no documents, the dashboard displays an appropriate empty state.

The empty state provides a clear path toward:

Creating a document
Importing a document

This keeps the application usable for a newly seeded user.

15. Dashboard Error State

If document loading fails, the dashboard presents a user-facing error instead of silently failing.

The UI avoids exposing:

database errors
stack traces
internal server details

The backend error is normalized through the API client.

16. Create Document Integration

The Phase 4A create dialog was connected to:

POST /api/documents

The workflow is:

Create
  ↓
Enter title
  ↓
Validate
  ↓
POST /api/documents
  ↓
Receive document
  ↓
Open document

The created document is owned by the authenticated user because the backend derives ownership from the JWT.

The frontend never sends a client-controlled owner ID.

17. Document Opening

The document page was connected to:

GET /api/documents/:id

When a document is opened:

The frontend requests the document.
The backend verifies access.
The backend returns document metadata and content.
The frontend loads the title.
The frontend initializes Tiptap with the returned JSON.
The user can edit the document.
18. Document Loading States

The editor page handles:

Loading
Successful document loading
Not found
Unauthorized access
Network/API failures

The application does not display placeholder document content as if it were persisted content.

19. Document Title Editing

The title field is connected to the document update endpoint:

PATCH /api/documents/:id

The title can be renamed and persisted.

Blank titles are rejected.

The backend remains the final authority for title validation.

20. Rich-Text Saving

Tiptap document content is saved through:

PATCH /api/documents/:id

The request contains the current Tiptap JSON structure.

The application does not send HTML as the persisted document format.

The save flow is:

Editor change
      ↓
Tiptap JSON
      ↓
Save action / save mechanism
      ↓
PATCH /api/documents/:id
      ↓
PostgreSQL JSONB

The UI reports the state of the save operation.

21. Save Status

The editor provides meaningful save feedback.

States include:

Saving...
Saved
Save failed

The interface does not claim that content is saved before the backend confirms the update.

This avoids giving the user a false persistence signal.

22. Persistence Verification

The core persistence requirement was verified through the browser workflow:

Create document
      ↓
Edit document
      ↓
Save
      ↓
Refresh
      ↓
Reopen
      ↓
Content remains

Rich-text formatting is stored as editor JSON and reconstructed when the document is reopened.

23. TXT Import Integration

The frontend import dialog was connected to:

POST /api/documents/import

using multipart form data.

The frontend supports:

.txt
.md

The file is sent directly to the backend.

The frontend does not duplicate the backend's content conversion logic.

24. TXT Import Workflow

The TXT import flow is:

Select .txt
     ↓
Validate file
     ↓
Upload
     ↓
Backend converts text
     ↓
Document created
     ↓
Frontend receives document
     ↓
Editor opens

The imported document becomes a normal editable document.

25. Markdown Import Workflow

Markdown files follow the same API flow:

Select .md
     ↓
Upload
     ↓
Backend converts supported Markdown
     ↓
Document created
     ↓
Editor opens

The backend handles the conversion into editor JSON.

The frontend does not maintain a separate Markdown parser.

26. Import Error Handling

The frontend handles important import failures, including:

Unsupported file type
File too large
Invalid request
Unauthorized request
Network failure
Server failure

The UI displays understandable error messages rather than internal backend details.

27. Sharing Integration

The sharing dialog was connected to:

GET /api/documents/:id/shares

and:

POST /api/documents/:id/shares

The owner can:

View collaborators
Add a seeded user
Share the document
View editor permission

The frontend uses the backend as the source of truth for sharing.

28. Collaborator Loading

When the share dialog is opened by the owner, the frontend loads the existing collaborators.

This prevents the UI from showing stale or locally invented collaborator information.

The response is displayed using the existing Phase 4A sharing design.

29. Share Workflow

The sharing flow is:

Owner opens document
        ↓
Share
        ↓
Enter seeded-user email
        ↓
Validate
        ↓
POST /api/documents/:id/shares
        ↓
Backend validates ownership
        ↓
Share created
        ↓
Collaborator list updated

Duplicate or invalid shares are handled using backend API responses.

30. Shared User Experience

A shared user receives the document through:

GET /api/documents

The document appears under:

Shared With Me

The user can open the document and edit it according to the Phase 3 editor permission model.

The owner-only sharing controls are not treated as available to an unauthorized/shared user.

31. Authorization Responsibility

The frontend does not attempt to implement its own security model.

The backend remains responsible for deciding whether a user can:

Read a document
Update a document
Share a document
List collaborators

The frontend only reflects the result.

For example:

Frontend request
      ↓
Backend authorization
      ↓
200 → display document
403 → show access error
404 → show not found

This prevents frontend visibility rules from becoming a security boundary.

32. Error Handling

The frontend handles the primary API status categories:

400 — Validation error
401 — Authentication required/invalid
403 — Access denied
404 — Resource not found
413 — File too large
500 — Server error
Network failure

Messages are normalized through the API client.

The frontend does not expose sensitive information such as:

DATABASE_URL
JWT_SECRET
PostgreSQL credentials
server stack traces
33. Duplicate Submission Prevention

Asynchronous actions use loading states to prevent accidental repeated submissions.

This applies to:

Login
Create document
Import
Share
Save

The UI disables or otherwise prevents repeated actions while the current operation is in progress where appropriate.

34. UI Preservation

The Phase 4A visual design was preserved.

The following were intentionally retained:

Typography
Dashboard layout
Document cards
Dialog styling
Editor page
Toolbar structure
Responsive layout
Sharing UI
Empty states

Phase 4B focused on functionality rather than redesign.

The goal was for the final application to feel like the same product that was established in Phase 4A.

35. Human Engineering Decisions
Preserve Phase 4A Design

The existing UI was retained rather than replacing it with a new design.

Reason:

Phase 4A already established the visual language.
Integration should not introduce unnecessary redesign.
This reduces regression risk.
Centralized API Client

All API communication was kept behind the frontend API boundary.

Reason:

Avoid duplicated request logic.
Normalize errors consistently.
Make backend integration easier to maintain.
Backend-Owned Authorization

The frontend does not decide whether a document is accessible.

Reason:

Security must remain server-side.
Prevents UI-only access controls from becoming a security vulnerability.
Native Tiptap JSON

The editor persists native Tiptap/ProseMirror JSON.

Reason:

Preserves rich-text structure.
Matches the PostgreSQL JSONB schema.
Avoids unnecessary HTML conversion.
Backend-Owned Import Conversion

TXT/Markdown conversion remains on the backend.

Reason:

Keeps conversion behavior centralized.
Avoids duplicate parsing logic.
Keeps the frontend focused on presentation and interaction.
MVP Scope Preserved

No real-time collaboration, comments, version history, export, or production authentication was added.

Reason:

These are outside the mandatory MVP.
The assessment prioritizes a complete core workflow.
36. Testing

Phase 4B verification included the existing backend test suite and frontend production build.

Backend tests were run using:

npm test --prefix backend

The Phase 3 integration and authorization tests remained passing.

Frontend production build was run using:

npm run build --prefix frontend

The frontend production build completed successfully.

Any frontend tests available in the project were also run as part of the verification process.

37. Manual Browser Verification

The completed browser workflow was manually verified.

Login

Verified:

Login page loads.
Seeded users are available.
Successful login reaches dashboard.
Invalid authentication state is handled.
Dashboard

Verified:

Documents load from the API.
Owned documents appear under My Documents.
Shared documents appear under Shared With Me.
Empty/loading/error states behave correctly.
Create

Verified:

Create dialog opens.
Blank title is rejected.
Valid title creates a document.
Created document can be opened.
Editor

Verified:

Existing document content loads.
Title loads.
Text can be edited.
Bold works.
Italic works.
Underline works.
Headings work.
Bullet lists work.
Numbered lists work.
Undo works.
Redo works.
Persistence

Verified:

Document can be saved.
Page can be refreshed.
Content remains after reopening.
Formatting remains after reopening.
Import

Verified:

.txt import works.
.md import works.
Imported content becomes editable.
Unsupported files are rejected.
Sharing

Verified:

Owner can open sharing.
Owner can add the second seeded user.
Collaborator appears in the sharing UI.
Shared user can see the document.
Shared user can open the document.
Shared user can edit according to permissions.
Changes persist.
38. Problems Encountered
Frontend/Backend Integration

Phase 4A was intentionally static, so connecting it required replacing placeholder API functions with real asynchronous requests.

The API client was used as the integration boundary to minimize changes across the UI.

Remote PostgreSQL Latency

The backend uses a hosted Neon PostgreSQL database.

Remote requests can be slower than local database requests, particularly during the first request.

The frontend therefore includes loading states instead of assuming immediate responses.

Editor Initialization

Tiptap must be initialized with the document JSON returned by the backend.

The implementation ensures that the editor is populated from persisted content rather than placeholder content.

Authentication State

The application needs to distinguish between:

no session
restoring session
valid session
invalid/expired session

This was handled through centralized frontend session behavior.

39. Security Considerations

No production credentials are included in the frontend.

The following remain server-side secrets:

DATABASE_URL
JWT_SECRET

The frontend only receives the JWT needed for the demo session.

The backend remains responsible for:

Identity
Ownership
Sharing
Authorization

The frontend does not send an owner ID to create documents.

The frontend does not rely on a client-provided user ID for document access.

40. Environment Configuration

The frontend uses:

VITE_API_BASE_URL

Example:

VITE_API_BASE_URL=http://localhost:3000/api

The actual environment file is not committed.

Only:

frontend/.env.example

is tracked.

The production deployment will provide the production API URL through the frontend environment configuration.

41. Phase 4B Definition of Done

Phase 4B is considered complete when:

Real demo login works.
JWT authentication works.
Session restoration works.
Logout works.
Protected routes behave correctly.
Dashboard loads real backend documents.
Owned and shared documents are separated.
User can create documents.
User can open documents.
User can rename documents.
Tiptap editor works.
Bold works.
Italic works.
Underline works.
Headings work.
Bulleted lists work.
Numbered lists work.
Undo works.
Redo works.
Rich-text JSON is persisted.
Save state is displayed accurately.
Refresh/reopen preserves document content.
Refresh/reopen preserves formatting.
.txt import works.
.md import works.
Imported documents are editable.
Owner can share documents.
Collaborators can be loaded.
Shared users can access shared documents.
Shared editors can edit according to backend permissions.
Authorization remains server-side.
API errors are handled clearly.
Loading states are implemented.
No secrets are exposed.
Existing backend tests continue to pass.
Frontend production build passes.
Manual end-to-end verification succeeds.
42. Intentionally Not Implemented

The following features remain outside Phase 4B:

Real-time collaboration
WebSockets
Comments
Suggestion mode
Version history
Document search
PDF export
DOCX export
Markdown export
OAuth
Production authentication
Notifications
Enterprise roles
Microservices
Containers
Deployment

These features are intentionally excluded from the MVP.

43. Phase 4B Outcome

Phase 4B transformed the application from a static frontend prototype into a functional full-stack browser workflow.

The architecture now connects:

React UI
   ↓
Tiptap Editor
   ↓
Frontend API Client
   ↓
JWT Authentication
   ↓
Express REST API
   ↓
Document Authorization
   ↓
Neon PostgreSQL

The core user experience is now:

User Login
     ↓
Dashboard
     ↓
Create / Import
     ↓
Rich Text Editing
     ↓
Save
     ↓
Persistent Document
     ↓
Share
     ↓
Second User
     ↓
Shared Document
     ↓
Collaborative Editing

This completes the main frontend implementation required before the final integration and QA phase.