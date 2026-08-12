# 032i — Render Static Site

> **Status:** ⏳ Open
> **Parent:** [032-deploy-vercel-render.md](032-deploy-vercel-render.md)

## Problem

Web is a Vue 3 + Quasar 2 SPA (`quasar build` → `apps/web/dist/spa`). Needs a free static
host. Render free **static sites** are free forever (web services free tier expires after 30
days + spins down). Quasar build must run in the bun monorepo — workspace deps
(`@hcdp/contract`/`@hcdp/domain`, TS source) must resolve.

## Scope

**New `render.yaml` (repo root):**
- `type: web`, `runtime: static`, `name: hcdp-web`.
- **No `rootDir`** (bun install must run at repo root for workspace links). Build:
  `bun install && bun run --filter @hcdp/web build`; add bun bootstrap if absent on Render
  build env (`curl -fsSL https://bun.sh/install | bash && ~/.bun/bin/bun ...`); npm fallback
  is workspace-compatible if needed.
- `staticPublishPath: apps/web/dist/spa`.
- `buildFilter.paths` → `apps/web/**`, `packages/**` (skip rebuilds on api-only changes).
- `envVars`: `VITE_API_URL` (Vercel API URL), `VITE_API_TOKEN` (`sync: false` — secret).

**CORS cross-link:** API `CORS_ORIGIN` must equal the Render URL (set at deploy, 032l).

## Tests

- `render blueprints validate render.yaml` passes (Render CLI ≥ 2.7).
- Local: `bun install && bun run --filter @hcdp/web build` produces `apps/web/dist/spa`.

## Definition of Done

- [ ] `render.yaml` committed + validates; web build green in monorepo.
- [ ] `bun run lint`, `bun run check` pass.
