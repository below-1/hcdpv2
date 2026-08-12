# 032 — Deploy: Vercel API + Turso DB + Render web

> **Status:** ⏳ Open
> **Branch:** `feat/vercel-render-deploy`

## Problem

API is Bun + Hono + SQLite `file:local.db`, unusable on serverless:

1. **SQLite file cannot persist on Vercel** — ephemeral filesystem per invocation.
2. **N+1 service-layer amplification** (perf doc `knowledges/performance-ddd-db.md`) —
   fine on local µs SQLite, but each query becomes a remote HTTP round-trip (~2ms) on
   Vercel + Turso, blowing past the 10s function limit on rekap/dashboard/sesi/import.
3. **`devRole` middleware defaults to `admin`** on missing header — unauthenticated open admin.
4. **`@hcdp/contract`/`@hcdp/domain` ship raw TS** (`exports.default = ./src/index.ts`) —
   not importable by Vercel's Node runtime unless bundled.
5. **Web** (Vue 3 + Quasar 2) static SPA needs a host — Render free static site.

## Decisions (locked)

- DB: **Turso** (libSQL) — drop-in, same SQLite dialect, `DATABASE_URL=libsql://...`.
- API auth: **static bearer token** (`API_AUTH_TOKEN`), `/api/health` exempt.
- Web auth: `VITE_API_TOKEN` baked into static build (accepted tradeoff: token visible in JS).
- Hosting: **Vercel** (API, Node runtime, `maxDuration: 60`) + **Render** (web, static site).
- Deployment: **CLI-based** (turso / vercel / render CLIs) via shell scripts + runbook.
- Perf pass runs **first** (pure code, testable locally, no cloud accounts).

## Phases

| Phase | Ticket | Content |
|---|---|---|
| 1. Perf | [032a](032a-perf-db-indexes.md) | DB indexes (P0) |
| 1. Perf | [032b](032b-perf-batch-agregasi.md) | Batch agregasi (P1) |
| 1. Perf | [032c](032c-perf-batch-listitems.md) | Batch listItems (P2) |
| 1. Perf | [032d](032d-perf-import.md) | Import: tx + maxKode + cache (P3) |
| 1. Perf | [032e](032e-perf-upsert-returning.md) | Upsert `.returning()` (P4) |
| 2. API deploy | [032f](032f-turso-remote-db.md) | Turso remote DB config |
| 2. API deploy | [032g](032g-api-bearer-auth.md) | Bearer auth + CORS Authorization |
| 2. API deploy | [032h](032h-vercel-entry.md) | Vercel entry + bundle + vercel.json |
| 3. Web | [032i](032i-render-static-site.md) | render.yaml static site |
| 3. Web | [032j](032j-web-auth-wiring.md) | Web Bearer header + blob CSV export |
| 4. Tooling | [032k](032k-deploy-scripts.md) | CLI deploy scripts + npm wrappers |
| 4. Tooling | [032l](032l-deploy-runbook.md) | Deploy runbook doc |

## Constraints

- **No domain/contract changes** — hexagonal boundary keeps perf/deploy work off pure domain.
- Migrations only via `db:generate` + commit; never hand-edit migration files.
- No merge to main until explicit instruction.

## Definition of Done (whole epic)

- [ ] All 12 child tickets ✅ Done, committed on `feat/vercel-render-deploy`.
- [ ] `bun run check` (incl. `db:check` drift gate), `bun run test`, `bun run lint` green.
- [ ] API deployed on Vercel against Turso; web deployed on Render; smoke test end-to-end.
