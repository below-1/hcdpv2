# 032c — Perf: Batch listItems (P2)

> **Status:** ✅ Done
> **Parent:** [032-deploy-vercel-render.md](032-deploy-vercel-render.md)

## Problem

`penugasanService.listItems` / `listItemsByPenilai` / `listItemsByPenilaiInSesi` run
`toListItem` **per penugasan** — each loads asn + pengguna + jabatan + standar + 4 penilaian
lists + 2 `kompetensi.listByKategori` calls. O(14N) sequential queries → sesi list blows
past the 10s limit on serverless at hundreds of penugasans.

## Scope

**`apps/api/src/infra/drizzle/repos.ts`** + **`apps/api/src/boundary/ports.ts`**:
- `ASNRepo.getMany(ids)`, `PenggunaRepo.getMany(ids)`, `JabatanRepo.getMany(ids)` — `inArray` on PK.

**`apps/api/src/services/penugasan.ts`** (lines 7-42):
- Batch variant of `toListItem`/`progresFor`: preload asn/pengguna/jabatan/standar per batch.
- **Load `kompetensi.list()` once per batch** and derive manajerial/'360' subsets in memory —
  eliminates the duplicated `listByKategori` per penugasan.
- Batch penilaian lists per penugasan (`listKompetensiFor` etc. from 032b).
- Wire `listItems`, `listItemsByPenilai`, `listItemsByPenilaiInSesi` to the batch path.

## Tests

- New unit test: batch listItems parity vs per-item output (same `PenugasanListItem` shape).
- Existing penugasan/sesi route + e2e tests pass unchanged.

## Definition of Done

- [x] getMany repos + batched toListItem/progresFor; all three list* methods on batch path.
- [x] Full suite green; `bun run lint`, `bun run check` pass.

## Implemented

- `ports.ts`/`repos.ts`: `ASNRepo.getMany`, `PenggunaRepo.getMany`, `JabatanRepo.getMany` (`inArray` on PK).
- `penugasan.ts`: `buildListContext` preloads asn/pengguna/jabatan/standar per batch, loads
  `kompetensi.list()` once (manajerial/'360' derived in memory), batch penilaian maps; all three
  list* methods + `item()` share one context path.
- `rekap.ts`: asn/jabatan lookups batched via getMany (removes last per-row N+1).
- New `penugasan.test.ts`: batch listItems parity vs manual composition + empty lists.
