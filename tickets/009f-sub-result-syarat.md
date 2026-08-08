# 009f — Sub Result Penilaian Syarat Jabatan

> **Status:** ⏳ Todo

## Goal

Add automatic calculation and manual assessor overrides for the **Sub Result** of Dimension 5: **Syarat Jabatan**, surface it in `@hcdp/domain`, `@hcdp/contract`, API service, and display it in Web UI (`BlockSyarat.vue` & assessment detail/summary views).

## Structure & Calculation Rules

1. **Total Skor**: Fully automatic sum of `nilaiKonversi` across all 5 Syarat items (`pangkat`, `jenjangPendidikan`, `bidangIlmu`, `pengalaman`, `predikatSKP`).
2. **Keterangan**: Automatic text generated from `subtotalSyarat` / score profile, overridable by assessor.
3. **Rekomendasi**: Automatic recommendation text generated from `subtotalSyarat` / score profile, overridable by assessor.
4. **Jalur Pengembangan**:
   - `pendidikan`: `'Tugas Belajar' | null` (Select control)
   - `klasikal`: `JalurKlasikal[]` (Multi-select)
   - `nonKlasikal`: `JalurNonKlasikal[]` (Multi-select)

## Information Gaps / Required Specs from User

- [ ] Exact score thresholds and default automatic string formulas for `keterangan` (Syarat Jabatan).
- [ ] Exact score thresholds and default automatic string formulas for `rekomendasi` (Syarat Jabatan).

## Definition of Done

- [ ] `packages/domain/src/scoring/syarat.ts`: Add `syaratSubResult(scores, overrideKeterangan, overrideRekomendasi, jalur)`.
- [ ] `apps/api/src/services/penilaian.ts`: Integrate Sub Result calculation into `buildContext` and `saveDraft`.
- [ ] `apps/web/src/components/penilaian/BlockSyarat.vue`: Render Sub Result card at the bottom of BlockSyarat.
- [ ] Add unit tests in `@hcdp/domain` and `apps/api`.
