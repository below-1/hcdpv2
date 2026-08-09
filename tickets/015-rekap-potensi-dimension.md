# 015 — Sesi Rekap Potensi Dimension

> **Status:** ✅ Done

## Goal

Add `potensi` dimension data to Sesi Rekap across contract, backend service, and AG Grid table in `SesiRekapPage.vue`.

## Implemented Scope

- **Contract (`packages/contract`)**:
  - [rekap.ts](file:///home/jorda/hcdpv2/packages/contract/src/rekap.ts): Added `potensi` to `rekapRowSchema` in `nilai` (`nilaiMapSchema`) and `totals` (`z.number()`).
  - [rekap.test.ts](file:///home/jorda/hcdpv2/packages/contract/src/rekap.test.ts): Updated `validPayload` test fixture to include `potensi`.
- **Backend API (`apps/api`)**:
  - [rekap.ts](file:///home/jorda/hcdpv2/apps/api/src/services/rekap.ts): Updated `rekapService` to query `repos.penilaian.getPotensi(p.id)` and populate `nilai.potensi` (mapping `POTENSI_ITEM_KEYS`) and `totals.potensi` (`potensiRecord?.skor ?? 0`).
- **Web UI (`apps/web`)**:
  - [SesiRekapPage.vue](file:///home/jorda/hcdpv2/apps/web/src/pages/SesiRekapPage.vue): Added `{ key: 'potensi', label: 'Potensi' }` to `DIMENSION_META` and rendered the 13 `POTENSI_ITEM_KEYS` columns along with Total Potensi.
- **Verification**:
  - `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0 clean.

## Definition of Done

- [x] Contract `rekapRowSchema` includes `potensi`.
- [x] Backend `rekapService` populates `potensi` items and total score.
- [x] `SesiRekapPage.vue` displays Potensi columns and values in AG Grid.
- [x] `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0.
