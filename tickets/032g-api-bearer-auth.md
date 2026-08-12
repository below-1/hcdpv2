# 032g — API Bearer Auth + CORS Authorization

> **Status:** ⏳ Open
> **Parent:** [032-deploy-vercel-render.md](032-deploy-vercel-render.md)

## Problem

`devRole` middleware (auth/dev-role.ts:8) defaults to `admin` when `X-Dev-Role` header is
missing → a public deploy is an unauthenticated admin API. Also, CORS `allowHeaders`
(index.ts:50) omits `Authorization` → browser preflight fails once the web sends a Bearer
token.

## Scope

**New `apps/api/src/auth/bearer.ts`:**
- When `config.apiAuthToken` is set: require `Authorization: Bearer <token>` on every request
  except `/api/health`; else 401. When unset (local dev): pass through.
- `config.ts`: add `apiAuthToken` from `API_AUTH_TOKEN` (default `undefined`).

**`apps/api/src/index.ts`:**
- Mount bearer middleware before `devRole`.
- Add `'Authorization'` to CORS `allowHeaders`.

**`.env.example`:** document `API_AUTH_TOKEN`.

## Tests

- New middleware test: no token → 401 (except health), correct token → pass, wrong token → 401,
  unset env → pass-through.
- Existing route tests unaffected (no token configured in test env).
- Route test: one gated route returns 401 under a configured token without header.

## Definition of Done

- [ ] Bearer middleware wired; CORS allows Authorization; health exempt.
- [ ] Full suite green; `bun run lint`, `bun run check` pass.
