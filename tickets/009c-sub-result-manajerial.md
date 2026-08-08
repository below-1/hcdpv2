# 009c — Sub Result Penilaian Kompetensi Manajerial & Sosial Kultural

> **Status:** ✅ Done


## Goal

Add automatic calculation and manual assessor overrides for the **Sub Result** of Dimension 2: **Kompetensi Manajerial & Sosial Kultural**, surface it in `@hcdp/domain`, `@hcdp/contract`, API service, and display it in Web UI (`BlockManajerial.vue` & assessment detail/summary views).

## Structure & Calculation Rules

1. **Total Skor**: Fully automatic sum of `nilaiKonversi` for all Manajerial items.
2. **Keterangan**: Automatic text generated from `subtotalManajerial` / score profile, overridable by assessor.
3. **Rekomendasi**: Automatic recommendation text generated from `subtotalManajerial` / score profile, overridable by assessor.
4. **Jalur Pengembangan**:
   - `pendidikan`: `'Tugas Belajar' | null` (Select control)
   - `klasikal`: `JalurKlasikal[]` (Multi-select)
   - `nonKlasikal`: `JalurNonKlasikal[]` (Multi-select)

## Formula Specifications

- **Keterangan Formula** (based on average item score `avg = subtotal / count`):
  - `avg <= 1`: `"Tidak Sesuai"`
  - `1 < avg < 2`: `"Kurang Sesuai"`
  - `2 <= avg <= 3`: `"Cukup Sesuai"`
  - `avg > 3`: `"Sangat Sesuai"`

- **Rekomendasi Formula**:
  - `"Sangat Sesuai"`: `"memiliki hampir semua kriteria dengan sangat baik, siap menduduki jabatan dengan sedikit atau tanpa pengembangan lebih lanjut."`
  - `"Sesuai"`: `"Cukup memenuhi kriteria jabatan, tetapi masih memerlukan beberapa pengembangan atau pelatihan untuk memenuhi standar penuh."`
  - `"Cukup Sesuai"`: `"memerlukan pengembangan yang signifikan di beberapa area utama agar bisa memenuhi standar jabatan yang diinginkan"`
  - `"Tidak Sesuai"` / `"Kurang Sesuai"`: `"tidak memenuhi kriteria utama untuk jabatan dan memerlukan perbaikan substansial di banyak area untuk bisa diandalkan."`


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

- [ ] `packages/domain/src/scoring/manajerial.ts`: Add `manajerialKeterangan`, `manajerialRekomendasi`, `manajerialSubResult`.
- [ ] `apps/api/src/services/penilaian.ts`: Integrate Sub Result calculation into `buildContext` and `saveDraft`.
- [ ] `apps/web/src/components/penilaian/BlockManajerial.vue`: Render Sub Result card at the bottom of BlockManajerial with real-time reactivity, formatted callouts, Ubah edit toggles, and 3-column Jalur Pengembangan list.
- [ ] Add unit tests in `@hcdp/domain` (`manajerial.test.ts`) and `apps/api` (`penilaian.test.ts`).


