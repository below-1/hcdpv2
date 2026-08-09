# 011a3 — Aggregation Web UI & Surface Integrations

> **Status:** ⬜ Todo
> **Parent:** [011a-agregasi-nilai.md](file:///home/jorda/hcdpv2/tickets/011a-agregasi-nilai.md)
> **Depends on:** [011a2-agregasi-api-backend.md](file:///home/jorda/hcdpv2/tickets/011a2-agregasi-api-backend.md)

## Goal

Surface live aggregation scores and admin sesi weight configuration controls across Quasar web pages.

## Scope

- Client (`apps/web/src/api/client.ts`):
  - Add typed client calls for `sesi.updateBobot` and `penugasan.getAgregasi`.
- Sesi Management:
  - `SesiNewPage.vue`: editable dimension weight inputs prefilled with defaults, UX sum=100% check.
  - `SesiDetailPage.vue`: admin weight editor card (editable in `draft`/`aktif`, disabled in `menunggu_finalisasi`/`selesai`).
- Penilaian & Rekap:
  - `PenilaianDetailPage.vue`: "Agregasi" tab showing normalized score breakdown per dimension and final aggregated score badge (or incomplete status).
  - `SesiRekapPage.vue`: add "Skor Agregasi" column to participants rekap table.
  - `HasilPage.vue` & `ResultCard.vue`: render final aggregated score badge.

## Definition of Done

- [ ] Web client API updates.
- [ ] Admin weight configuration UI in Sesi pages.
- [ ] Aggregation score breakdown tab & surface components.
- [ ] `bun run check`, `bun run test`, `bun run build` pass.
