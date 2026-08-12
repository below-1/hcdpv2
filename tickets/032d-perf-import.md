# 032d — Perf: Import Optimization (P3)

> **Status:** ✅ Done
> **Parent:** [032-deploy-vercel-render.md](032-deploy-vercel-render.md)

## Problem

`apps/api/src/services/importAsn.ts` per row:
- `matchJabatan` → `findByNamaNormalized` = **full `jabatan` scan**, normalized per row in JS.
- New jabatan → `nextJabatanKode` = **another full `jabatan` scan** (JS `Math.max`).
- Upserts not wrapped in one transaction → round trip per row, no atomicity.

5,000-row import ≈ 15-25k queries; on serverless this exceeds even the 60s max. Also a
failed import mid-way leaves a partially applied batch.

## Scope

**`apps/api/src/services/matching.ts`:**
- `nextJabatanKode` → new repo method `JabatanRepo.maxKode()` running
  `MAX(CAST(kode AS INTEGER))` (kode is TEXT; JS previously did `Number(kode)`).
- `matchJabatan` accepts an in-memory `Map<normalizedNama, Jabatan>` built from one
  `jabatan.list()` up front → no per-row scan.

**`apps/api/src/infra/drizzle/repos.ts`:**
- Widen `createDrizzleRepositories` (and `standarWithChildren`/helpers) to accept
  `LibSQLDatabase | LibSQLTransaction` structurally, so repos can be bound to a tx.

**`apps/api/src/services/importAsn.ts`:**
- Wrap the row loop (upserts + jabatan create + history) in a single `db.transaction`.
- Pass tx-bound repos (or tx-aware path) into the loop; `importBatch.create` included.
- In-memory jabatan cache initialized once.

## Tests

- `importAsn.test.ts` passes unchanged (valid/invalid NIP, dedupe, history, auto-jabatan).
- New test: import failure rolls back atomically (nothing persisted on error).
- `JabatanRepo.maxKode` unit test (numeric, mixed/non-numeric kode, empty).

## Definition of Done

- [x] maxKode SQL + jabatan cache; import loop in single transaction.
- [x] Full suite green; `bun run lint`, `bun run check` pass.

## Implemented

- `repos.ts`: `JabatanRepo.maxKode()` via `MAX(CAST(kode AS INTEGER))`; `createDrizzleRepositories`
  accepts a structural Db (`LibSQLDatabase` | `LibSQLTransaction`) and exposes `Repositories.transaction`.
- `matching.ts`: `matchJabatan` uses in-memory `Map<normalizedNama, Jabatan>` + `maxKode` (no per-row scan).
- `importAsn.ts`: row loop + batch + histories wrapped in single `repos.transaction`; jabatan cache
  built once from `tx.jabatan.list()`.
- New tests: `maxKode` (empty / mixed non-numeric / all non-numeric), import rollback atomicity.
