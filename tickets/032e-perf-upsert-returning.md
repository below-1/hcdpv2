# 032e — Perf: Upsert `.returning()` (P4)

> **Status:** ✅ Done
> **Parent:** [032-deploy-vercel-render.md](032-deploy-vercel-render.md)

## Problem

Every `upsertKompetensi/Diklat/Syarat/Potensi` in `repos.ts` does
`onConflictDoUpdate` then **re-SELECTs** the row (no `.returning()`). `saveDraft` ≈ 67 round
trips per save (23 upserts × insert+select). Halving write round trips is trivial.

## Scope

**`apps/api/src/infra/drizzle/repos.ts`** (lines 639-668, 692-713, 728-758, 770-777):
- Replace `insert().values(...).onConflictDoUpdate(...)` + follow-up `select()` with
  `insert(...).onConflictDoUpdate(...).returning()` and map the returned row.
- Preserve exact returned shape (`id`, `penugasanId`, values) — no behavioral change.

## Tests

- Existing `penilaian.test.ts`, `penilaian-route.test.ts`, `e2e.test.ts` pass unchanged
  (insert + update + idempotent re-save paths).

## Definition of Done

- [x] 4 upsert methods use `.returning()`; read-back selects removed.
- [x] Full suite green; `bun run lint`, `bun run check` pass.

## Implemented

- `repos.ts`: `upsertKompetensi`/`upsertDiklat`/`upsertSyarat`/`upsertPotensi` now chain
  `.onConflictDoUpdate(...).returning()` — single round trip, no follow-up SELECT. Same returned shape.
