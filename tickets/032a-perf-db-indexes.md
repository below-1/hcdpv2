# 032a — Perf: DB Indexes (P0)

> **Status:** ✅ Done
> **Parent:** [032-deploy-vercel-render.md](032-deploy-vercel-render.md)

## Problem

SQLite has no implicit index on FK columns. Perf audit (`knowledges/performance-ddd-db.md`)
shows 6 FK columns unindexed → every `list(sesiId)`, `listByAsn`, `listByPenilai`,
`getActiveForJabatan`, `asn.list({jabatanId})`, `listJabatanHistory` is a **full table scan**.
On serverless these scans become wasted remote row reads (Turso quota + latency).

## Scope

Add `index()` declarations in `apps/api/src/db/schema.ts`:

- `penugasan`: `sesi_id`, `asn_id`, `penilai_id`
- `standar`: `jabatan_id` + composite `(jabatan_id, aktif)`
- `asn`: `jabatan_id`
- `asn_jabatan_history`: `asn_id`

Then:

1. `bun run db:generate` → commit generated migration (never hand-edit).
2. `bun run db:migrate` (local, keeps dev DB in sync).
3. Optional `EXPLAIN QUERY PLAN` spot-check on a scan-heavy query.

## Definition of Done

- [x] Migration `0002_empty_epoch.sql` committed; `bun run db:check` clean (drift gate).
- [x] All 6 FK columns indexed per schema.ts.
- [x] `bun run test` green (behavioral no-op).

## Implemented

- `schema.ts`: `index()` on `penugasan(sesi_id, asn_id, penilai_id)`, `standar(jabatan_id)` +
  composite `(jabatan_id, aktif)`, `asn(jabatan_id)`, `asn_jabatan_history(asn_id)`.
- Migration `0002_empty_epoch.sql` via `db:generate`; applied locally via `db:migrate`.
- `bun run check` clean, 68 tests pass.
