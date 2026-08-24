# Phase 5 — Integration QA

## Status

Blocked by the external PostgreSQL TLS connection path.

## Root cause

The configured Neon PostgreSQL hostname resolves and accepts a TCP connection on port 5432. Three independent Node `pg` client probes then receive `ECONNRESET` while waiting for PostgreSQL SSL negotiation:

- the configured direct endpoint;
- the direct endpoint with certificate verification explicitly enabled; and
- the corresponding Neon pooled endpoint.

This happens before a PostgreSQL session is established, so it is not caused by the application pool, migrations, demo-user lookup, or JWT generation/validation. The active network path is reported by the environment as ProTUN; this evidence establishes a reset between this machine and Neon at the PostgreSQL TLS layer, but does not by itself prove whether the VPN path or the Neon endpoint is responsible.

## Configuration and hardening

- `backend/.env` is ignored by Git and is the configuration loaded by `dotenv` when backend commands run from `backend/`.
- The active database configuration is a password-bearing PostgreSQL URL using TLS; credentials and secrets were not logged or committed.
- The pool has a 10-second connection timeout, 30-second idle timeout, keepalive, a bounded size, a five-minute client lifetime, and an idle-client error handler.
- Database network resets/timeouts return `503 SERVICE_UNAVAILABLE` with a safe retry message rather than a generic `500` or an exposed stack trace.
- `.env.example` contains placeholders only and specifies `sslmode=verify-full`, making certificate verification explicit and avoiding the `pg-connection-string` warning associated with ambiguous `require` semantics.

## Diagnostics performed

- Inspected the environment loader, database client, migration/seed scripts, package manifests, and ignore rules.
- Confirmed the active URL is loaded from `backend/.env` without displaying its credential material.
- Resolved the configured Neon hostname to IPv4 addresses.
- Confirmed `Test-NetConnection` succeeds to port 5432.
- Ran parallel direct `pg.Client` probes issuing `SELECT NOW()` using direct/default TLS, direct/verified TLS, and pooled/default TLS. All failed with `read ECONNRESET` after about 21 seconds.

## Verification results

- `npm run migrate --prefix backend`: blocked by `Connection terminated due to connection timeout`.
- `npm run seed --prefix backend`: blocked by `Connection terminated due to connection timeout`.
- `npm test --prefix backend`: 3 tests passed; the enabled document integration test failed only because its initial demo-login request correctly received `503` while Neon was unavailable.
- `npm run build --prefix frontend`: passed.
- `GET /api/health`: passed (`200`).
- Unauthenticated protected route: passed (`401`).
- Missing, malformed, and expired JWT tests: passed.
- Demo login currently returns safe `503 SERVICE_UNAVAILABLE`, as expected while Neon cannot establish a PostgreSQL session.
- Database migration, seed, document integration test, CRUD/import/sharing, and browser persistence QA cannot run until connectivity is restored. The integration test remains enabled and fails at its initial demo login rather than being weakened or skipped.

## Required manual action

Retest the same Neon connection from a network path outside ProTUN (for example, temporarily disconnect the VPN or use an approved non-VPN network) without changing application code. If it succeeds, allow PostgreSQL TLS traffic to the Neon hostname through the VPN/firewall policy. If it still resets from a normal network, verify the Neon project is active and obtain a current connection string from its Neon console. Then rerun migration, seed, the backend tests, and browser QA.

## Files changed in Phase 5

- `backend/src/db/client.js`
- `backend/src/app.js`
- `backend/tests/auth.test.js`
- `backend/.env.example`
- `assessment-notes/PHASE-5-INTEGRATION-QA.md`
