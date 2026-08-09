# 011a — Per-Penilaian Result Aggregation (Agregasi Nilai)

> **Status:** ✅ Done
> 
> - [011a1-agregasi-domain-contract.md](file:///home/jorda/hcdpv2/tickets/011a1-agregasi-domain-contract.md) — ✅ Done
> - [011a2-agregasi-api-backend.md](file:///home/jorda/hcdpv2/tickets/011a2-agregasi-api-backend.md) — ✅ Done
> - [011a3-agregasi-web-ui.md](file:///home/jorda/hcdpv2/tickets/011a3-agregasi-web-ui.md) — ✅ Done

## Initial state

Each penilaian produces 6 independent dimension sub-results (`bidang`, `manajerial`, `360`, `diklat`, `syarat`, `potensi`) exposed as `HasilDimensi` in `AssessmentContext` (`hasilDimensi`) and summed per-dimension in rekap/HasilPage. There is **no single combined score** for an ASN's penilaian.

Dimension scales are incompatible (potensi 0–100 vs sums of `nilaiKonversi` with per-item max 1–4), so a plain weighted sum is meaningless. Also note `HasilDimensi.bidang.totalSkor` uses `levelBidangScore` (1–4/item), NOT `nilaiKonversi` (1–3) — the two disagree.

## Goal

Add a live-computed **aggregated score** per penugasan (one ASN-in-sesi) combining all 6 dimensions via admin-configurable, per-sesi weights. Weighted, normalized to a common scale, surfaced in 4 places. Pure number — no jalurPengembangan/grade.

## Shared conventions (resolved)

- **Formula:** `normalized_dim = Σ nilaiKonversi / achievableMax_dim`; `final = Σ (normalized_dim × weight_dim)`. All `nilaiKonversi`-based (bidang `bidangNilai` 1–3, manajerial/360 `manajerialNilai` 1–4, diklat `diklatNilai` 0/1/3/4, syarat `syaratNilai` per-item, potensi skor ÷ 100).
- **achievableMax:** per-penugasan, from standar snapshot item counts. bidang 3×n, manajerial/360 4×n, diklat 4×n, syarat = Σ per-item max (pengalaman 25, pangkat 30, jenjangPendidikan 20, predikatSKP 30), potensi 100. Empty diklat counts 0 in total AND in denominator (e.g. 3 items incl. 1 empty → ÷12).
- **Null policy (Option M):** `final = null` until all 6 dimensions complete. No partial renormalization. Matches `HasilDimensi.totalSkor: null` convention.
- **Weights model (Option Z):** snapshot stored on `Sesi.bobotDimensi`, copied from `DEFAULT_BOBOT_DIMENSI` at creation, admin-editable during `draft`/`aktif`, frozen from `menunggu_finalisasi`. **Live** aggregation — pure function `aggregate(penilaian rows, sesi bobot)`, no stored score, no backfill.
- **Constraints:** sum = 100%, each > 0, decimals allowed, validated **server-side** via zod (UI sum check is UX only). No global template (hardcoded defaults only).
- **Default weights:** `{ bidang: 20, manajerial: 20, '360': 20, diklat: 15, syarat: 15, potensi: 10 }`.
- **Aggregation unit:** penugasan (unique ASN-in-sesi enforced at `apps/api/src/services/penugasan.ts:77`).
- Contract-first: domain → contract → api → web. No `any`. Semantic design tokens.

## Definition of done

- [x] `@hcdp/domain`: `BobotDimensi` type, `Sesi.bobotDimensi`, `DEFAULT_BOBOT_DIMENSI`, pure `scoring/agregasi.ts` scorer + unit tests.
- [x] `@hcdp/contract`: `bobotDimensiSchema`, sesi schemas gain `bobotDimensi`, `updateSesiBobotSchema`, `agregasiResponseSchema`, `assessmentContext.agregasi`, `hasilSesi.skor.final` + schema tests.
- [x] API: `services/agregasi.ts`; `sesiService.updateBobot` (rejects frozen status); routes `PATCH /api/sesi/:id/bobot` (admin) + `GET /api/penugasan/:id/agregasi`; `buildContext` includes `agregasi`; rekap rows gain aggregated column; `getHasilForAsn` skor gains `final`; seed `se-1`/`se-2` get `bobotDimensi`; service/route/e2e tests.
- [x] Web: client `sesi.updateBobot` + `penugasan.agregasi`; `SesiNewPage` editable weights (defaults prefilled); `SesiDetailPage` weight editor (admin, draft/aktif); `PenilaianDetailPage` "Agregasi" tab; `HasilPage`/`ResultCard` show `final`.
- [x] `bun run lint`, `bun run check`, `bun run test`, `bun run build` all pass.
