# 032k — CLI Deploy Scripts

> **Status:** ⏳ Open
> **Parent:** [032-deploy-vercel-render.md](032-deploy-vercel-render.md)

## Problem

Three providers, three CLIs, repeated setup. Deployment should be repeatable from the
terminal, non-interactive, token-driven, and safe to rerun.

## Scope

**New `scripts/deploy/` (shell), each idempotent, secrets via env only (never committed):**

- **`db.sh`** (Turso):
  - `turso auth login` (or `TURSO_API_TOKEN`); `turso db create hcdp` (skip if exists);
    `turso db tokens create hcdp` → `TURSO_AUTH_TOKEN`; apply each `apps/api/drizzle/*.sql`
    in order via `turso db shell hcdp --file`.
- **`api.sh`** (Vercel):
  - `vercel login` (or `VERCEL_TOKEN`); `vercel link` (once); push env
    `DATABASE_URL`/`TURSO_AUTH_TOKEN`/`API_AUTH_TOKEN`/`CORS_ORIGIN` to `production`
    (value via stdin `vercel env add <name> production <<< value`); `vercel deploy --prod`.
- **`web.sh`** (Render):
  - `render login` (or `RENDER_API_KEY`); `render services create` from `render.yaml` (once);
    `render deploys create <SERVICE_ID> --wait` (SERVICE_ID from first create output or
    `render services -o json`).

**Root `package.json`:** scripts `deploy:db`, `deploy:api`, `deploy:web` wrapping the scripts.

## Tests

- `bash -n` syntax check on all scripts; `shfmt` if available.
- Dry-run review: no destructive/non-reversible command runs without confirmation.

## Definition of Done

- [ ] Three scripts + three npm wrappers committed; syntax-checked.
- [ ] Scripts documented in runbook (032l); no secrets committed.
