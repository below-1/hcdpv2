# 008c — Deskripsi Penilaian Kompetensi Bidang

> **Status:** ✅ Done

## Initial state

- `PenilaianKompetensi` (kategori = `'bidang'`) currently stores `kompetensiId`, `skor`, `label`, `nilaiKonversi`, and `alasan`.
- `deskripsi` is optional across dimensions. Kompetensi Bidang text spec to be provided.

## Goal

Add dynamic calculation of optional `deskripsi` for Penilaian Kompetensi Bidang based on `label` / level match, surface it in `@hcdp/domain`, `@hcdp/contract`, API service, and display it in Web UI (`BlockBidang.vue` & assessment summary views).

## Definition of done

- [x] `packages/domain/src/scoring/bidang.ts`: add and export `bidangDeskripsi(label)`.
- [x] `packages/domain/src/types.ts`: add `deskripsi?: string | null` to `PenilaianKompetensi`.
- [x] `packages/contract/src/penilaian.ts`: add `deskripsi: z.string().nullable().optional()` to `penilaianKompetensiSchema`.
- [x] `apps/api/src/services/penilaian.ts`: update `recomputeKompetensi` to calculate `deskripsi` on-the-fly for bidang.
- [x] `apps/web/src/components/penilaian/BlockBidang.vue`: render dynamic `deskripsi` text below selection control (or `"-"` fallback when unselected).
- [x] Add unit tests in `@hcdp/domain`, `@hcdp/contract`, and `apps/api`.

## Files

- `packages/domain/src/scoring/bidang.ts` & `bidang.test.ts`
- `packages/domain/src/types.ts`
- `packages/contract/src/penilaian.ts`
- `apps/api/src/services/penilaian.ts`
- `apps/web/src/components/penilaian/BlockBidang.vue`

