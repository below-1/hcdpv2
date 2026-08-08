# 009e — Sub Result Penilaian Diklat Kompetensi

> **Status:** ⏳ Todo

## Goal

Add automatic calculation and manual assessor overrides for the **Sub Result** of Dimension 4: **Diklat Kompetensi**, surface it in `@hcdp/domain`, `@hcdp/contract`, API service, and display it in Web UI (`BlockDiklat.vue` & assessment detail/summary views).

## Structure & Calculation Rules

1. **Total Skor**: Fully automatic sum of `nilaiKonversi` across all Diklat items (`teknis`, `manajerial`, `fungsional`).
2. **Keterangan**: Automatic text generated from `subtotalDiklat` / score profile, overridable by assessor.
3. **Rekomendasi**: Automatic recommendation text generated from `subtotalDiklat` / score profile, overridable by assessor.
4. **Jalur Pengembangan**:
   - `pendidikan`: `'Tugas Belajar' | null` (Select control)
   - `klasikal`: `JalurKlasikal[]` (Multi-select)
   - `nonKlasikal`: `JalurNonKlasikal[]` (Multi-select)

## Information Gaps / Required Specs from User

- [ ] Exact score thresholds and default automatic string formulas for `keterangan` (Diklat Kompetensi).
- [ ] Exact score thresholds and default automatic string formulas for `rekomendasi` (Diklat Kompetensi).

## Definition of Done

- [ ] `packages/domain/src/scoring/diklat.ts`: Add `diklatSubResult(scores, overrideKeterangan, overrideRekomendasi, jalur)`.
- [ ] `apps/api/src/services/penilaian.ts`: Integrate Sub Result calculation into `buildContext` and `saveDraft`.
- [ ] `apps/web/src/components/penilaian/BlockDiklat.vue`: Render Sub Result card at the bottom of BlockDiklat.
- [ ] Add unit tests in `@hcdp/domain` and `apps/api`.
