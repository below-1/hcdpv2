# 009e — Sub Result Penilaian Diklat Kompetensi

> **Status:** ✅ Done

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

## Formula Specifications

- **Keterangan Formula** (based on total score `totalScore`):
  - `totalScore <= 3`: `"Kurang"`
  - `4 <= totalScore <= 6`: `"Baik"`
  - `totalScore >= 7`: `"Sangat Baik"`

- **Rekomendasi Formula**:
  - `"Sangat Baik"`: `"Pegawai menunjukkan kompetensi unggul dari semua diklat."`
  - `"Baik"`: `"Pegawai cukup kompeten, ada beberapa kekurangan kecil."`
  - `"Kurang"`: `"Pegawai tidak memenuhi kebutuhan kompetensi."`


## UI Real-Time Reactivity & Reset-to-Auto

- Real-time reactive updates: `totalSkor`, default `keterangan`, and default `rekomendasi` must update in real-time as item values change.
- Manual override tracking: Show `Manual Override` / `Otomatis` status chips for `keterangan` and `rekomendasi`.
- Per-field reset button: Render `icon="autorenew"` reset button in input slot when field is overridden.
- Card reset button: Render `Reset ke Otomatis` button in Sub Result header card.

## UI Layout & Interaction Specifications

1. **Visual Hierarchy & Framing**:
   - Priority 1 (Highest Focus): `A. Hasil & Evaluasi Dimensi` (`Keterangan` & `Rekomendasi`) in dark container card (`bg-stone-900 result-box-primary`) with gold section header (`text-h6 text-primary`), star icon (`stars`), and `Otomatis` / `Manual Override` status chips.
   - Priority 2 (Secondary Focus): `B. Jalur Pengembangan` in dark container card (`bg-stone-900 result-box-secondary`) with primary header (`school`).
   - Priority 3: Individual item rows at top with dividers.

2. **Formatted Callout Text Display & Ubah Edit Toggle**:
   - Default Mode (`!isEditingSubResult`): Render `Keterangan` and `Rekomendasi` as visually distinct callout blocks (`border-left-primary bg-stone-800 q-pa-md`) with formatted multiline text paragraph (`style-rekomendasi-text text-body1 text-grey-2`).
   - `Ubah / Override` Toggle Button (`icon="edit"`): Reveals inline edit controls (`Pilih Template Rekomendasi...` category dropdown + multiline autogrow textarea + `Selesai Edit` button + `autorenew` reset button).

3. **Jalur Pengembangan 3-Column Display & List**:
   - Default Mode (`!isEditingJalur`): Render 3 equal grid columns (`col-12 col-md-4`) with styled callout cards (`border-left-primary bg-stone-800`):
     - Col 1 (`Jalur Pendidikan`): Chip or `- Belum dipilih`.
     - Col 2 (`Pelatihan Klasikal`): Vertical bulleted list (`<ul class="q-pl-md text-body2 text-grey-2">`) or `- Belum dipilih`.
     - Col 3 (`Pelatihan Non Klasikal`): Vertical bulleted list (`<ul class="q-pl-md text-body2 text-grey-2">`) or `- Belum dipilih`.
   - Dedicated `Ubah` Toggle Button (`icon="edit"`): On section header, toggles 3-column `q-select` inputs.

## Definition of Done

- [x] `packages/domain/src/scoring/diklat.ts`: Add `diklatKeterangan`, `diklatRekomendasi`, `diklatSubResult`.
- [x] `apps/api/src/services/penilaian.ts`: Integrate Sub Result calculation into `buildContext` and `saveDraft`.
- [x] `apps/web/src/components/penilaian/BlockDiklat.vue`: Render Sub Result card at the bottom of BlockDiklat with real-time reactivity, formatted callouts, Ubah edit toggles, and 3-column Jalur Pengembangan list.
- [x] Add unit tests in `@hcdp/domain` (`diklat.test.ts`) and `apps/api` (`penilaian.test.ts`).

## What Was Implemented

- `diklatKeterangan(totalScore)`: `null` when no score, else `>= 7` → `Sangat Baik`, `4..6` → `Baik`, `<= 3` → `Kurang`.
- `diklatRekomendasi(keterangan)`: maps `Sangat Baik` / `Baik` / `Kurang` to the ticket's recommendation texts.
- `diklatSubResult(scores, overrideKeterangan?, overrideRekomendasi?, jalur?)`: returns `HasilDimensi` with sum `totalSkor` (null unless all scores present) and auto/overridden `keterangan`, `rekomendasi`, `jalurPengembangan`.
- API `buildContext` now includes `hasilDimensi.diklat` (surfaces via `saveDraft` → `buildContext`); contract schema already had the `diklat` key.
- Web `BlockDiklat.vue`: Priority 1 (Hasil & Evaluasi Dimensi) + Priority 2 (Jalur Pengembangan) dark container cards with gold headers, `Otomatis`/`Manual Override` chips, `Ubah / Override` and dedicated `Ubah` toggles, `autorenew` per-field + `Reset ke Otomatis` card reset, callout text display, and 3-column Jalur Pengembangan display/edit.
- Added `calcSubResultDiklat` to `apps/web/src/lib/preview.ts`.
- Tests: 3 new domain tests in `diklat.test.ts`, API assertion for `ctx.hasilDimensi.diklat` in `penilaian.test.ts`. All 128 tests pass.


