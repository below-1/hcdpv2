# 009b — Sub Result Penilaian Kompetensi Bidang

> **Status:** ⏳ Todo

## Goal

Add automatic calculation and manual assessor overrides for the **Sub Result** of Dimension 1: **Kompetensi Bidang**, surface it in `@hcdp/domain`, `@hcdp/contract`, API service, and display it in Web UI (`BlockBidang.vue` & assessment detail/summary views).

## Structure & Calculation Rules

1. **Total Skor**: Fully automatic sum of `nilaiKonversi` for all 8 Kompetensi Bidang items (range: 8 to 24).
2. **Keterangan**: Automatic text generated from `subtotalBidang` / score profile, overridable by assessor.
3. **Rekomendasi**: Automatic recommendation text generated from `subtotalBidang` / score profile, overridable by assessor.
4. **Jalur Pengembangan**:
   - `pendidikan`: `'Tugas Belajar' | null` (Select control)
   - `klasikal`: `JalurKlasikal[]` (Multi-select)
   - `nonKlasikal`: `JalurNonKlasikal[]` (Multi-select)

## Information Gaps / Required Specs from User

- [ ] Exact score thresholds and default automatic string formulas for `keterangan` (Kompetensi Bidang).
- [ ] Exact score thresholds and default automatic string formulas for `rekomendasi` (Kompetensi Bidang).

## Definition of Done

- [ ] `packages/domain/src/scoring/bidang.ts`: Add `bidangSubResult(scores, overrideKeterangan, overrideRekomendasi, jalur)`.
- [ ] `apps/api/src/services/penilaian.ts`: Integrate Sub Result calculation into `buildContext` and `saveDraft`.
- [ ] `apps/web/src/components/penilaian/BlockBidang.vue`: Render Sub Result card at the bottom of BlockBidang (Total Skor, Keterangan input, Rekomendasi input, Jalur Pengembangan inputs).
- [ ] Add unit tests in `@hcdp/domain` and `apps/api`.
