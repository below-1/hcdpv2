# 010c — AGENTS.md Architecture Section + README Reconcile

> **Status:** ✅ Done

## Initial state

- `AGENTS.md` (39 lines) covers commands, design tokens, ticket workflow — but has **no architecture or data-flow description**. A new agent can't map request → handler → service → storage.
- `README.md:55-62` documents `db:*` scripts "in apps/api" (`db:generate`, `db:push`, `db:migrate`, `db:studio`) that **don't exist yet** — ticket 007 (Drizzle) is still `⏳ Todo`. The root `db:*` scripts delegate via `bun run --filter './apps/api' …` and would currently fail because `apps/api/package.json` has no `db:*` scripts.
- Post-010b the API boundary folder is `apps/api/src/boundary/`.

## Goal

Make the entry docs truthful and give an agent a data-flow map. Docs-only, no code changes.

## Shared conventions (resolved)

- Refer to the post-010b naming: `apps/api/src/boundary/ports.ts`.
- Keep `AGENTS.md` short (< ~60 lines) — it is read first and long docs get skipped.

## Definition of done

- [x] `AGENTS.md` gains an **Architecture** section (~12 lines) describing the flow:
      request → Hono route (validates via `@hcdp/contract` zod) → service (business logic) → port
      (`apps/api/src/boundary/ports.ts`) → repo impl; contract-first direction
      (`contract → domain`, apps depend on both, no reverse imports — enforced by `bun run lint`);
      web uses a single typed API client (`apps/web/src/api/client.ts`) that validates every response
      against `@hcdp/contract`.
- [x] `AGENTS.md` **Commands** adds `bun run lint` and `bun run test` (added in 010a).
- [x] `README.md` db section: replace the "optional, in apps/api" block with a short note that Drizzle is **pending ticket 007 — app currently runs in-memory**; the root `db:*` scripts will work once 007 lands.
- [x] `README.md` remains accurate for ports, env vars, and single-app run commands.

## Files

- `AGENTS.md`
- `README.md`

## Acceptance tests

- A fresh agent reads `AGENTS.md` and can state the data flow and how to run lint/tests without opening code.
- `README.md` documents no command that currently fails (i.e. no claim that `db:*` works today).
- `bun run lint` + `bun run check` still pass (unchanged behavior).
