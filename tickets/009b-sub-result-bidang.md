# 009b — Sub Result Penilaian Kompetensi Bidang

> **Status:** ✅ Done

## Goal

Add automatic calculation and manual assessor overrides for the **Sub Result** of Dimension 1: **Kompetensi Bidang**, surface it in `@hcdp/domain`, `@hcdp/contract`, API service, and display it in Web UI (`BlockBidang.vue` & assessment detail/summary views).

## Domain Logic & Formulas

### 1. Total Skor
Automatic sum of raw levels (1 for `KURANG`, 2 for `CUKUP`, 3 for `BAIK`, 4 for `BAIK SEKALI`) across all 8 Kompetensi Bidang items.

### 2. Keterangan
Function `bidangKeterangan(totalSkor: number | null): string | null`:
- `totalSkor <= 13`: `"Kurang Unggul"`
- `14 <= totalSkor <= 20`: `"Cukup Unggul"`
- `21 <= totalSkor <= 27`: `"Unggul"`
- `totalSkor >= 28`: `"Sangat Unggul"`
- `totalSkor === null`: `null`

### 3. Rekomendasi
Function `bidangRekomendasi(keterangan: string | null): string | null`:
- `"Sangat Unggul"`: `"menunjukkan kompetensi yang sangat tinggi di seluruh aspek penilaian. Ia tidak hanya memenuhi, tetapi juga melampaui ekspektasi, sehingga dianggap sebagai kandidat terbaik untuk menduduki jabatan."`
- `"Unggul"`: `"memenuhi sebagian besar kriteria dengan baik. Ia menunjukkan kompetensi yang solid dan dinilai layak untuk menduduki jabatan, meskipun mungkin masih ada ruang kecil untuk penyempurnaan."`
- `"Cukup Unggul"`: `"memiliki kompetensi dasar yang cukup untuk mendukung pelaksanaan tugas. Namun, ia memerlukan pengembangan lebih lanjut dalam beberapa aspek untuk mencapai kualifikasi yang optimal sesuai dengan tuntutan jabatan."`
- `"Kurang Unggul"`: `"dianggap belum memenuhi kriteria minimum yang diperlukan untuk menduduki jabatan. Ia membutuhkan peningkatan signifikan dalam keterampilan, pengalaman, atau kualifikasi agar dapat memenuhi standar yang ditetapkan."`
- `null`: `null`

### 4. Jalur Pengembangan
- `pendidikan`: `'Tugas Belajar' | null` (Select control)
- `klasikal`: `JalurKlasikal[]` (Multi-select)
- `nonKlasikal`: `JalurNonKlasikal[]` (Multi-select)

## Definition of Done

- [x] `packages/domain/src/scoring/bidang.ts`: Add `bidangKeterangan`, `bidangRekomendasi`, `bidangSubResult`.
- [x] `apps/api/src/services/penilaian.ts`: Integrate Sub Result calculation into `buildContext` and `saveDraft`.
- [x] `apps/web/src/components/penilaian/BlockBidang.vue`: Render Sub Result card at the bottom of BlockBidang.
- [x] Add unit tests in `@hcdp/domain` (`bidang.test.ts`) and `apps/api` (`penilaian.test.ts`).


