# Phase 6 — Production Deployment

## Status

Deployment configuration is ready. A live deployment was not created because this workspace has no connected Render or Vercel account and the repository has no Git remote.

## Architecture

```text
Vercel (frontend/Vite SPA) -- HTTPS API requests --> Render (backend/Express) -- TLS --> Neon PostgreSQL
```

## Deployment URLs

- Vercel frontend URL: not created in this workspace.
- Render backend URL: not created in this workspace.

After Render creates the web service, set the Vercel `VITE_API_BASE_URL` value to the generated Render URL followed by `/api`. After Vercel creates the production deployment, set Render `CORS_ORIGIN` to that exact Vercel origin.

## Render deployment

The root `render.yaml` defines the `ajaia-api` Node web service with `backend` as its root directory.

- Build command: `npm ci`
- Pre-deploy command: `npm run migrate && npm run seed`
- Start command: `npm start`
- Health check endpoint: `/api/health`

Required environment-variable names:

- `DATABASE_URL`
- `JWT_SECRET`
- `NODE_ENV`
- `CORS_ORIGIN`

`DATABASE_URL` and `CORS_ORIGIN` are deliberately configured as Render dashboard values. Render generates `JWT_SECRET`; no secret value is committed. The backend rejects missing `DATABASE_URL`, `JWT_SECRET`, or `CORS_ORIGIN` when `NODE_ENV=production`.

## Vercel deployment

Create the Vercel project with `frontend` as the root directory. Vite's existing production build command is `npm run build`; its output directory is `dist`. `frontend/vercel.json` rewrites SPA routes to `index.html` so dashboard and document URLs work on refresh.

Required environment-variable name:

- `VITE_API_BASE_URL`

The production client does not fall back to a localhost API URL. Without this variable it displays a configuration error rather than calling the wrong host.

## Database setup

Render's pre-deploy command runs the existing idempotent migration and seed scripts against Neon. It neither resets the database nor deletes seeded users. This requires a Neon connection that is reachable from Render.

## Verification

- `VITE_API_BASE_URL=https://ajaia-api.example.onrender.com/api npm run build` passed locally.
- A backend process using production-shaped `NODE_ENV`, `DATABASE_URL`, `JWT_SECRET`, and `CORS_ORIGIN` values started successfully. `GET /api/health` returned `200`, and the exact configured origin received `Access-Control-Allow-Origin`.
- `npm test --prefix backend` has 3 passing tests; its enabled document integration test remains blocked at demo login by the Phase 5 local Neon connection timeout (`503`).
- Full production smoke testing remains pending deployment and a reachable Neon connection. The Phase 5 local machine's Neon TLS reset must not be used as evidence about Render's network path.

## Known limitations

- No authenticated Render/Vercel deployment capability or Git remote was available in this workspace, so deployment URLs and live smoke-test results cannot be verified here.
- The deployed Vercel URL must be set in Render's `CORS_ORIGIN` exactly, including scheme and without a path.
