# 016 — Sesi Rekap Pinned-Right Final Aggregated Score Column

> **Status:** ✅ Done

## Goal

Include the dynamically computed weighted final score (`skorAkhir`) in Sesi Rekap API response and display it as a pinned-right column in `SesiRekapPage.vue`.

## Implemented Scope

- **Contract (`packages/contract`)**:
  - [rekap.ts](file:///home/jorda/hcdpv2/packages/contract/src/rekap.ts): Added `skorAkhir: z.number().nullable()` to `rekapRowSchema`.
  - [rekap.test.ts](file:///home/jorda/hcdpv2/packages/contract/src/rekap.test.ts): Updated `validPayload` test fixture.
- **Backend API (`apps/api`)**:
  - [rekap.ts](file:///home/jorda/hcdpv2/apps/api/src/services/rekap.ts): Updated `rekapService` to invoke `agregasiService(repos).getAgregasiForPenugasan(p.id)` and populate `skorAkhir: agregasi.final`.
- **Web UI (`apps/web`)**:
  - [SesiRekapPage.vue](file:///home/jorda/hcdpv2/apps/web/src/pages/SesiRekapPage.vue): Added a pinned-right column definition `{ field: 'skorAkhir', headerName: 'Skor Akhir', pinned: 'right', width: 120 }`.
- **Verification**:
  - `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0 clean.

## Definition of Done

- [x] `rekapRowSchema` includes `skorAkhir: z.number().nullable()`.
- [x] Backend `rekapService` computes `skorAkhir` via `agregasiService`.
- [x] `SesiRekapPage.vue` displays `Skor Akhir` pinned to the right edge of AG Grid.
- [x] `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0.
