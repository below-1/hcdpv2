# 008a — Deskripsi Penilaian Diklat

> **Status:** ✅ Done

## Initial state

- `PenilaianDiklat` currently stores `jenis`, `skalaNilai`, `nilaiKonversi`, and `catatan`.
- Text description mapping formulas for Diklat are defined in `knowledges/deskripsi-item.txt`.

## Goal

Add dynamic calculation of optional `deskripsi` for Penilaian Diklat based on `jenis` and `skalaNilai`, surface it in `@hcdp/domain`, `@hcdp/contract`, API service, and display it in Web UI (`BlockDiklat.vue` & assessment summary views).

## Domain logic (mapped from `knowledges/deskripsi-item.txt`)

Function `diklatDeskripsi(jenis: JenisDiklat, skala: SkalaDiklat | null): string | null`:

- **Diklat Teknis:**
  - `'Sesuai'`: `"Diklat teknis yang sepenuhnya mendukung keterampilan praktis yang dibutuhkan oleh pegawai untuk melaksanakan tugas mereka dalam jabatan yang diemban."`
  - `'Relevan'`: `"Diklat teknis yang memberikan pengetahuan atau keterampilan yang berguna, meskipun tidak sepenuhnya langsung berhubungan dengan tugas utama jabatan."`
  - `'Tidak Sesuai'`: `"Diklat teknis yang tidak memiliki keterkaitan langsung dengan keahlian atau pekerjaan yang dibutuhkan dalam jabatan pegawai."`
  - `null` / `'empty'` / `'something wrong'`: `null`

- **Diklat Manajerial:**
  - `'Sesuai'`: `"Diklat manajerial yang sangat relevan dan mendukung pengembangan keterampilan manajerial seperti kepemimpinan, perencanaan, dan pengambilan keputusan yang diperlukan dalam jabatan."`
  - `'Relevan'`: `"Diklat manajerial yang bermanfaat, meskipun tidak sepenuhnya langsung berhubungan dengan tugas atau peran manajerial yang diemban."`
  - `'Tidak Sesuai'`: `"Diklat manajerial yang tidak mendukung pengembangan keterampilan kepemimpinan dan manajerial dalam jabatan yang diemban."`
  - `null` / `'empty'` / `'something wrong'`: `null`

- **Diklat Fungsional:**
  - `'Sesuai'`: `"Diklat fungsional yang sangat sesuai dan mendukung tugas spesifik yang dijalankan dalam jabatan pegawai. Pelatihan ini membantu pengembangan keterampilan yang relevan dengan bidang pekerjaan."`
  - `'Relevan'`: `"Diklat fungsional yang masih memberikan kontribusi positif meskipun tidak sepenuhnya berfokus pada tugas pokok yang diemban pegawai."`
  - `'Tidak Sesuai'`: `"Diklat fungsional yang tidak terkait langsung dengan pekerjaan yang diemban, sehingga tidak memberikan kontribusi berarti bagi pengembangan kompetensi pegawai dalam bidang fungsional."`
  - `null` / `'empty'` / `'something wrong'`: `null`

## Definition of done

- [x] `packages/domain/src/scoring/diklat.ts`: add and export `diklatDeskripsi(jenis, skala)`.
- [x] `packages/domain/src/types.ts`: add `deskripsi?: string | null` to `PenilaianDiklat`.
- [x] `packages/contract/src/penilaian.ts`: add `deskripsi: z.string().nullable().optional()` to `penilaianDiklatSchema`.
- [x] `apps/api/src/services/penilaian.ts`: update `recomputeDiklat` and `buildContext` to calculate `deskripsi` on-the-fly via `diklatDeskripsi`.
- [x] `apps/web/src/components/penilaian/BlockDiklat.vue`: render dynamic `deskripsi` text below selection control (or `"-"` fallback when unselected).
- [x] Render `deskripsi` in summary/review modal and result detail components.
- [x] Add unit tests in `@hcdp/domain` (`diklat.test.ts`) and `apps/api` (`penilaian.test.ts`).

## Files

- `packages/domain/src/scoring/diklat.ts` & `diklat.test.ts`
- `packages/domain/src/types.ts`
- `packages/contract/src/penilaian.ts` & `penilaian.test.ts`
- `apps/api/src/services/penilaian.ts` & `penilaian.test.ts`
- `apps/web/src/components/penilaian/BlockDiklat.vue`

## Acceptance tests

- `bun run check` clean across all workspaces.
- `bun run test` passes (domain, contract, api tests).
- Web UI shows description dynamically upon selecting diklat score option.
