# 032l — Deploy Runbook

> **Status:** ⏳ Open
> **Parent:** [032-deploy-vercel-render.md](032-deploy-vercel-render.md)

## Problem

CLI deploy flow (Turso + Vercel + Render) is spread across three providers. Operators need a
single reference: prerequisites, tokens, one-time vs recurring steps, env matrix, and rollback.

## Scope

**New `knowledges/deploy.md`:**
- **Prerequisites:** CLIs (`turso`, `vercel`, `render`), accounts, tokens
  (`TURSO_API_TOKEN`/`TURSO_AUTH_TOKEN`, `VERCEL_TOKEN`, `RENDER_API_KEY`).
- **Env matrix:** provider → env vars (`DATABASE_URL`, `TURSO_AUTH_TOKEN`, `API_AUTH_TOKEN`,
  `CORS_ORIGIN` on Vercel; `VITE_API_URL`, `VITE_API_TOKEN` on Render).
- **One-time vs recurring:** db create/token/migrate/seed once; env set once; deploys recurring.
- **Order:** db → api → web (per `scripts/deploy/*.sh`, 032k).
- **Secret hygiene:** `.env.production` gitignored, never commit tokens; token rotation.
- **Rollback:** Vercel redeploy previous commit (`vercel deploy --prod` on old SHA);
  Render redeploy previous deploy (`render deploys create` with prior commit).
- **Verification:** `GET /api/health`, dashboard smoke, CSV export, import.
- **Turso quota notes:** free tier row-read/write limits; batch queries (032b/032c) keep
  reads in budget.

## Tests

- Doc reviewed against actual `scripts/deploy/*.sh` commands.
- Commands verified during first live deploy.

## Definition of Done

- [ ] `knowledges/deploy.md` committed, matches scripts, covers env + rollback + hygiene.
