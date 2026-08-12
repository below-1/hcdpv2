# 032a — Perf: DB Indexes (P0)

> **Status:** ⏳ Open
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

- [ ] Migration `0002_*.sql` committed; `bun run db:check` clean (drift gate).
- [ ] All 6 FK columns indexed per schema.ts.
- [ ] `bun run test` green (behavioral no-op).
