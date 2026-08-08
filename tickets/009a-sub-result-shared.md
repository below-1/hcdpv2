# 009a — Shared Sub Result Data Models & Schemas

> **Status:** ✅ Done

## Goal

Define shared domain enums, TypeScript interfaces, Zod contract schemas, and API persistence layer for the **Sub Result per Dimension** feature across all 5 evaluation dimensions (`bidang`, `manajerial`, `360`, `diklat`, `syarat`).

## Sub Result Structure

Each evaluation dimension will have a Sub Result (`HasilDimensi`):
- `totalSkor`: `number | null` (Fully automatic, computed from sum of all items in the dimension)
- `keterangan`: `string | null` (Automatic based on score/level rules, overridable by assessor)
- `rekomendasi`: `string | null` (Automatic based on score/level rules, overridable by assessor)
- `jalurPengembangan`:
  - `pendidikan`: `'Tugas Belajar' | null` (Manual by assessor)
  - `klasikal`: `JalurKlasikal[]` (Multiple choices, manual by assessor)
  - `nonKlasikal`: `JalurNonKlasikal[]` (Multiple choices, manual by assessor)

## Enums Defined in `@hcdp/domain`

1. `JALUR_PENDIDIKAN`: `['Tugas Belajar']`
2. `JALUR_KLASIKAL`:
   - `'Pelatihan struktural kepemimpinan'`
   - `'Pelatihan manajerial'`
   - `'Pelatihan teknis'`
   - `'Pelatihan fungsional'`
   - `'Pelatihan sosial kultural'`
   - `'Seminar/konferensi/sarasehan'`
   - `'Workshop atau lokakarya'`
   - `'Kursus'`
   - `'Penataran'`
   - `'Bimbingan teknis'`
   - `'Sosialisasi'`
   - `'Jalur pengembangan kompetensi dalam bentuk klasikal lainnya'`
3. `JALUR_NON_KLASIKAL`:
   - `'Coaching'`
   - `'Mentoring'`
   - `'E-learning'`
   - `'Pelatihan Jarak Jauh'`
   - `'Datasering (secondment)'`
   - `'Pembelajaran alam terbuka (outbond)'`
   - `'Patok banding (benchmarking)'`
   - `'Pertukaran antar PNS dengan pegawai swasta/BUMN/BUMD'`
   - `'Belajar mandiri (self development)'`
   - `'Komunitas belajar (community of practices)'`
   - `'Bimbingan di tempat kerja'`
   - `'Magang/praktik kerja'`
   - `'Jalur pengembangan kompetensi dalam bentuk pelatihan non klasikal lainnya'`

## Definition of Done

- [x] `packages/domain/src/enums.ts`: Add `JALUR_PENDIDIKAN`, `JALUR_KLASIKAL`, `JALUR_NON_KLASIKAL` arrays and types.
- [x] `packages/domain/src/types.ts`: Add `JalurPengembangan` and `HasilDimensi` interfaces.
- [x] `packages/contract/src/penilaian.ts`: Add Zod schemas (`jalurPengembanganSchema`, `hasilDimensiSchema`, `saveHasilDimensiSchema`).
- [x] Add unit tests in `@hcdp/domain` and `@hcdp/contract`.

