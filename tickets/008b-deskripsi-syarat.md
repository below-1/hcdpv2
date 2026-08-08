# 008b — Deskripsi Penilaian Syarat

> **Status:** ⏳ Todo

## Initial state

- `PenilaianSyarat` currently stores `item`, `skalaNilai`, `nilaiKonversi`, and `catatan`.
- `deskripsi` is optional across dimensions. Syarat text spec to be provided.

## Goal

Add dynamic calculation of optional `deskripsi` for Penilaian Syarat based on `item` and `skalaNilai`, surface it in `@hcdp/domain`, `@hcdp/contract`, API service, and display it in Web UI (`BlockSyarat.vue` & assessment summary views).

## Definition of done

- [ ] `packages/domain/src/scoring/syarat.ts`: add and export `syaratDeskripsi(item, skala)`.
- [ ] `packages/domain/src/types.ts`: add `deskripsi?: string | null` to `PenilaianSyarat`.
- [ ] `packages/contract/src/penilaian.ts`: add `deskripsi: z.string().nullable().optional()` to `penilaianSyaratSchema`.
- [ ] `apps/api/src/services/penilaian.ts`: update `recomputeSyarat` to calculate `deskripsi` on-the-fly.
- [ ] `apps/web/src/components/penilaian/BlockSyarat.vue`: render dynamic `deskripsi` text below selection control (or `"-"` fallback when unselected).
- [ ] Add unit tests in `@hcdp/domain`, `@hcdp/contract`, and `apps/api`.

## Files

- `packages/domain/src/scoring/syarat.ts` & `syarat.test.ts`
- `packages/domain/src/types.ts`
- `packages/contract/src/penilaian.ts`
- `apps/api/src/services/penilaian.ts`
- `apps/web/src/components/penilaian/BlockSyarat.vue`
