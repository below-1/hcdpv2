# 009c — Sub Result Penilaian Kompetensi Manajerial & Sosial Kultural

> **Status:** ⏳ Todo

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

## Information Gaps / Required Specs from User

- [ ] Exact score thresholds and default automatic string formulas for `keterangan` (Kompetensi Manajerial).
- [ ] Exact score thresholds and default automatic string formulas for `rekomendasi` (Kompetensi Manajerial).

## UI Real-Time Reactivity & Reset-to-Auto

- Real-time reactive updates: `totalSkor`, default `keterangan`, and default `rekomendasi` must update in real-time as item values change.
- Manual override tracking: Show `Manual Override` / `Otomatis` badges for `keterangan` and `rekomendasi`.
- Per-field reset button: Render `icon="autorenew"` reset button in input slot when field is overridden.
- Card reset button: Render `Reset Semua ke Otomatis` button in Sub Result header card.

## Definition of Done

- [ ] `packages/domain/src/scoring/manajerial.ts`: Add `manajerialKeterangan`, `manajerialRekomendasi`, `manajerialSubResult`.
- [ ] `apps/api/src/services/penilaian.ts`: Integrate Sub Result calculation into `buildContext` and `saveDraft`.
- [ ] `apps/web/src/components/penilaian/BlockManajerial.vue`: Render Sub Result card at the bottom of BlockManajerial with real-time reactivity and `autorenew` reset buttons.
- [ ] Add unit tests in `@hcdp/domain` (`manajerial.test.ts`) and `apps/api` (`penilaian.test.ts`).

