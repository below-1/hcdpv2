# 032f — Turso Remote DB Config

> **Status:** ⏳ Open
> **Parent:** [032-deploy-vercel-render.md](032-deploy-vercel-render.md)

## Problem

`config.ts` only reads `DATABASE_URL` (default `file:local.db`). Vercel cannot host a SQLite
file (ephemeral filesystem). Turso = same libSQL/SQLite dialect, drop-in via `libsql://` URL —
but the client must also pass an auth token, and `drizzle-kit` needs the token to run
migrations against the remote.

## Scope

**`apps/api/src/config.ts`:**
- Add `tursoAuthToken` from `TURSO_AUTH_TOKEN` (default `undefined`).

**`apps/api/src/db/client.ts`:**
- `createClient({ url, authToken: url.startsWith('libsql://') ? config.tursoAuthToken : undefined })`.
- `file:` path unchanged → local dev untouched.

**`apps/api/drizzle.config.ts`:**
- Add `authToken: process.env.TURSO_AUTH_TOKEN` to `dbCredentials` when URL is `libsql://`
  (enables `bun run db:migrate` / `db:seed` against Turso from CLI).

**`.env.example`:** document `DATABASE_URL=libsql://...`, `TURSO_AUTH_TOKEN`.

## Tests

- Existing `createDb`/test-db paths unchanged (file URL, no token).
- Unit: client factory passes authToken only for `libsql://` URLs.

## Definition of Done

- [ ] Config + client + drizzle.config wired; local `file:` behavior unchanged.
- [ ] Full suite green; `bun run check` pass.
- [ ] `bun run db:check` still clean against local schema.
