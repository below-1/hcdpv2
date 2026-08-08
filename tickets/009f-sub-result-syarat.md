# 009f — Sub Result Penilaian Syarat Jabatan

> **Status:** ✅ Done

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

- [x] Exact score thresholds and default automatic string formulas for `keterangan` (Syarat Jabatan).
- [x] Exact score thresholds and default automatic string formulas for `rekomendasi` (Syarat Jabatan).

## Formula Specifications (from user)

- **Keterangan** (based on total score `totalScore`, max 130):
  - `totalScore <= 60`: `"Tidak Sesuai"`
  - `61 <= totalScore <= 75`: `"Kurang Sesuai"`
  - `76 <= totalScore <= 100`: `"Cukup Sesuai"`
  - `totalScore > 100`: `"Sangat Sesuai"`
  - (Derived from the Excel formula `IF(AN<=60;"Tidak Sesuai";IF(AN>=51 AND AN<76;"Kurang Sesuai";IF(AN>=76 AND AN<=100;"Cukup Sesuai";"Sangat Sesuai")))`; the `>=51` bound is redundant given the earlier `<=60` check.)

- **Rekomendasi**:
  - `"Sangat Sesuai"`: `"dinilai sangat unggul dalam memenuhi seluruh kriteria yang ditetapkan untuk jabatan. Ia menunjukkan kompetensi, pengalaman, dan kualifikasi yang tepat, sehingga dianggap siap menduduki jabatan tanpa memerlukan pengembangan tambahan."`
  - `"Cukup Sesuai"`: `"dinilai cukup memenuhi kriteria untuk jabatan yang dimaksud. Ia memiliki dasar kompetensi yang baik, namun terdapat beberapa aspek yang membutuhkan pengembangan kecil agar dapat beradaptasi secara optimal dalam posisi tersebut."`
  - `"Kurang Sesuai"`: `"dinilai belum memenuhi standar yang diperlukan untuk jabatan. Ia menunjukkan adanya potensi, tetapi membutuhkan pengembangan besar dalam hal keterampilan, pengalaman, atau kualifikasi untuk dapat memenuhi tuntutan jabatan secara efektif."`
  - `"Tidak Sesuai"`: `"dinilai tidak memenuhi kriteria utama yang diperlukan untuk jabatan. Kinerja, pengalaman, atau kualifikasi mereka berada di bawah standar minimum, sehingga dianggap tidak siap untuk menduduki posisi tersebut."`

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

- [x] `packages/domain/src/scoring/syarat.ts`: Add `syaratKeterangan`, `syaratRekomendasi`, `syaratSubResult`.
- [x] `apps/api/src/services/penilaian.ts`: Integrate Sub Result calculation into `buildContext` and `saveDraft`.
- [x] `apps/web/src/components/penilaian/BlockSyarat.vue`: Render Sub Result card at the bottom of BlockSyarat with real-time reactivity, formatted callouts, Ubah edit toggles, and 3-column Jalur Pengembangan list.
- [x] Add unit tests in `@hcdp/domain` (`syarat.test.ts`) and `apps/api` (`penilaian.test.ts`).

## What Was Implemented

- `syaratKeterangan(totalScore)`: `<=60` → `Tidak Sesuai`, `61..75` → `Kurang Sesuai`, `76..100` → `Cukup Sesuai`, `>100` → `Sangat Sesuai`.
- `syaratRekomendasi(keterangan)`: maps the four keterangan values to the user-specified recommendation texts.
- `syaratSubResult(scores, overrideKeterangan?, overrideRekomendasi?, jalur?)`: returns `HasilDimensi` with sum `totalSkor` (null unless all scores present) and auto/overridden `keterangan`, `rekomendasi`, `jalurPengembangan`.
- API `buildContext` now includes `hasilDimensi.syarat` (surfaces via `saveDraft` → `buildContext`); contract schema already had the `syarat` key.
- Web `BlockSyarat.vue`: Priority 1 (Hasil & Evaluasi Dimensi) + Priority 2 (Jalur Pengembangan) dark container cards with gold headers, `Otomatis`/`Manual Override` chips, `Ubah / Override` and dedicated `Ubah` toggles, `autorenew` per-field + `Reset ke Otomatis` card reset, callout text display, and 3-column Jalur Pengembangan display/edit.
- Added `calcSubResultSyarat` to `apps/web/src/lib/preview.ts`.
- Tests: 3 new domain tests in `syarat.test.ts`, API assertion for `ctx.hasilDimensi.syarat` in `penilaian.test.ts`. All 131 tests pass.


