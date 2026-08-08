# 008d — Deskripsi Penilaian Kompetensi Manajerial & 360

> **Status:** ⏳ Todo

## Initial state

- `PenilaianKompetensi` (kategori = `'manajerial'` / `'360'`) currently stores `kompetensiId`, `skor`, `label`, `nilaiKonversi`, and `alasan`.
- `deskripsi` is optional across dimensions. Manajerial & 360 text specs to be provided.

## Goal

Add dynamic calculation of optional `deskripsi` for Penilaian Kompetensi Manajerial & 360 based on `label`, surface it in `@hcdp/domain`, `@hcdp/contract`, API service, and display it in Web UI (`BlockManajerial.vue` & `Block360.vue` & assessment summary views).

## Definition of done

- [ ] `packages/domain/src/scoring/manajerial.ts` & `360.ts`: add and export `manajerialDeskripsi(label)` & `tigaEnamNolDeskripsi(label)`.
- [ ] `packages/domain/src/types.ts`: ensure `deskripsi?: string | null` is populated for manajerial & 360 rows.
- [ ] `apps/api/src/services/penilaian.ts`: update `recomputeKompetensi` to calculate `deskripsi` for manajerial & 360 items.
- [ ] `apps/web/src/components/penilaian/BlockManajerial.vue` & `Block360.vue`: render dynamic `deskripsi` text below selection control (or `"-"` fallback when unselected).
- [ ] Add unit tests in `@hcdp/domain`, `@hcdp/contract`, and `apps/api`.

## Files

- `packages/domain/src/scoring/manajerial.ts` & `360.ts`
- `packages/domain/src/types.ts`
- `packages/contract/src/penilaian.ts`
- `apps/api/src/services/penilaian.ts`
- `apps/web/src/components/penilaian/BlockManajerial.vue` & `Block360.vue`
