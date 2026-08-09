# 011a2 — Aggregation API Backend Services & Endpoints

> **Status:** ✅ Done
> **Parent:** [011a-agregasi-nilai.md](file:///home/jorda/hcdpv2/tickets/011a-agregasi-nilai.md)
> **Depends on:** [011a1-agregasi-domain-contract.md](file:///home/jorda/hcdpv2/tickets/011a1-agregasi-domain-contract.md)

## Goal

Implement backend API services, endpoints, and data pipelines for sesi weight management and live penugasan score aggregation.

## Implemented Scope

- Services (`apps/api/src/services`):
  - Updated `MemorySesiRepo` & `seed.ts` to supply default `bobotDimensi` on Sesi creation & seeds (`se-1`, `se-2`).
  - Added `updateBobot` method to `sesiService` rejecting updates in `menunggu_finalisasi` and `selesai` statuses.
  - Created [agregasi.ts](file:///home/jorda/hcdpv2/apps/api/src/services/agregasi.ts): live computation via domain engine.
  - Wired `agregasi` into `buildContext`, `getHasilForAsn` (`skor.final`), and `getSesiRekap`.
- Routes (`apps/api/src/routes`):
  - `PATCH /api/sesi/:id/bobot` (Admin only).
  - `GET /api/penugasan/:id/agregasi` (Authenticated).
- Tests:
  - Created [agregasi.test.ts](file:///home/jorda/hcdpv2/apps/api/src/services/agregasi.test.ts) testing live calculation and status-based weight update restrictions.

## Definition of Done

- [x] Sesi weight update endpoint & status restriction logic.
- [x] Penugasan aggregation endpoint & context/rekap integrations.
- [x] API integration and e2e tests passing.
- [x] `bun run check` & `bun run test` pass.
