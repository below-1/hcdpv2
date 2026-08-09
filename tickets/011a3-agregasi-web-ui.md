# 011a3 — Aggregation Web UI & Surface Integrations

> **Status:** ✅ Done
> **Parent:** [011a-agregasi-nilai.md](file:///home/jorda/hcdpv2/tickets/011a-agregasi-nilai.md)
> **Depends on:** [011a2-agregasi-api-backend.md](file:///home/jorda/hcdpv2/tickets/011a2-agregasi-api-backend.md)

## Goal

Surface live aggregation scores and admin sesi weight configuration controls across Quasar web pages.

## Implemented Scope

- Client (`apps/web/src/api/client.ts`):
  - Added typed API calls `api.sesi.updateBobot` and `api.penilaian.agregasi`.
- Sesi Management:
  - `SesiNewPage.vue`: added Bobot Dimensi inputs prefilled with `DEFAULT_BOBOT_DIMENSI` & real-time sum=100% check.
  - `SesiDetailPage.vue`: added Bobot Dimensi editor card for Admin in `draft`/`aktif` states (disabled in `menunggu_finalisasi`/`selesai`).
- Penilaian & Surfaces:
  - `PenilaianDetailPage.vue`: added "7. Agregasi" tab showing normalized breakdown per dimension and live final score.
  - `ResultCard.vue`: added Skor Agregasi badge displaying final score.

## Definition of Done

- [x] Web client API updates.
- [x] Admin weight configuration UI in Sesi pages.
- [x] Aggregation score breakdown tab & surface components.
- [x] `bun run check`, `bun run test`, `bun run build` pass.
