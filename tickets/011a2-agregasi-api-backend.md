# 011a2 — Aggregation API Backend Services & Endpoints

> **Status:** ⬜ Todo
> **Parent:** [011a-agregasi-nilai.md](file:///home/jorda/hcdpv2/tickets/011a-agregasi-nilai.md)
> **Depends on:** [011a1-agregasi-domain-contract.md](file:///home/jorda/hcdpv2/tickets/011a1-agregasi-domain-contract.md)

## Goal

Implement backend API services, endpoints, and data pipelines for sesi weight management and live penugasan score aggregation.

## Scope

- Services (`apps/api/src/services`):
  - `sesiService.create`: snapshot default `bobotDimensi`.
  - `sesiService.updateBobot(sesiId, bobot)`: reject update if status is `menunggu_finalisasi` or `selesai`.
  - `agregasiService.getAgregasiForPenugasan(penugasanId)`: live computation via domain engine.
  - Wire `agregasi` into `penugasanService.buildContext`, `rekapService`, and `penilaianService.getHasilForAsn`.
  - Seed update: seeds `se-1` and `se-2` gain `bobotDimensi`.
- Routes (`apps/api/src/routes`):
  - `PATCH /api/sesi/:id/bobot` (Admin).
  - `GET /api/penugasan/:id/agregasi` (Authenticated).
- Tests:
  - Service & route integration tests.
  - E2E tests for weight updating permission & live aggregation calculation.

## Definition of Done

- [ ] Sesi weight update endpoint & status restriction logic.
- [ ] Penugasan aggregation endpoint & context/rekap integrations.
- [ ] API integration and e2e tests passing.
- [ ] `bun run check` & `bun run test` pass.
