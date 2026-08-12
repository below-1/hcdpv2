# 032b — Perf: Batch Agregasi (P1)

> **Status:** ✅ Done
> **Parent:** [032-deploy-vercel-render.md](032-deploy-vercel-render.md)

## Problem

`agregasiService.getAgregasiForPenugasan` ≈ 11 queries/call, invoked **per penugasan** in
loops. Rekap O(17N), dashboard O(11M), `getHasilForAsn` O(16N). On serverless each query is a
remote HTTP round trip (~2ms) → rekap/dashboard exceed the 10s default Vercel limit at
hundreds of penugasans. Goal: collapse to ~7 queries total.

## Scope

**`apps/api/src/infra/drizzle/repos.ts`** (new batch methods, all `inArray(penugasanId, ids)`):
- `PenilaianRepo.listKompetensiFor(ids)` / `listDiklatFor(ids)` / `listSyaratFor(ids)` /
  `listPotensiFor(ids)` → grouped `Map<penugasanId, rows>`.
- `StandarRepo.getMany(ids)` — reuse `standarWithChildren` (already array-aware).
- `SesiRepo.getMany(ids)`.

**`apps/api/src/boundary/ports.ts`**: add the new method signatures.

**`apps/api/src/services/agregasi.ts`**: `getAgregasiForPenugasans(ids)` → `Map<penugasanId, HasilAgregasi>`
— one pass of batch lists, same `aggregatePenilaian` math per penugasan.

**Rewire callers to batch path:**
- `services/rekap.ts:26-85` — batch lists + `getAgregasiForPenugasans` per sesi.
- `services/dashboard.ts:21-25` — batch agregasi per sesi.
- `services/penilaian.ts:getHasilForAsn` (line 214) — batch lists.

## Tests

- New unit tests for batch repo methods (grouping, empty ids).
- New unit test for `getAgregasiForPenugasans` parity vs per-penugasan output.
- Existing `agregasi.test.ts`, `rekap.test.ts`, `dashboard.test.ts`, `penilaian.test.ts`,
  `e2e.test.ts` must pass **unchanged** (response shapes identical).

## Definition of Done

- [x] Batch methods + ports; rekap/dashboard/getHasilForAsn on batch path.
- [x] Full suite green; `bun run lint`, `bun run check` pass.

## Implemented

- `ports.ts`: `PenugasanRepo.getMany`, `SesiRepo.getMany`, `StandarRepo.getMany`,
  `PenilaianRepo.listKompetensiFor/listDiklatFor/listSyaratFor/listPotensiFor`.
- `repos.ts`: batch impls (guarded empty-ids, `inArray`).
- `agregasi.ts`: extracted `aggregateFor`; `getAgregasiForPenugasans(ids)` → `Map<id, HasilAgregasi>`;
  single `getAgregasiForPenugasan` now parallel-fetches.
- `rekap.ts` / `dashboard.ts` / `penilaian.ts getHasilForAsn` rewired to batch path.
- New tests: `repos.test.ts` (grouping, empty ids), agregasi parity in `agregasi.test.ts`.
