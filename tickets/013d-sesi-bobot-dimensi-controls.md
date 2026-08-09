# 013d — Interactive Weight Distribution Controls for Sesi New Page

> **Status:** ✅ Done

## Goal

Replace raw numeric inputs for `bobotDimensi` on `SesiNewPage.vue` with interactive, linked slider controls, a visual percentage distribution progress bar, and preset buttons to make setting dimension weights effortless and error-free.

## Implemented Scope

- **Web UI (`apps/web`)**:
  - [SesiNewPage.vue](file:///home/jorda/hcdpv2/apps/web/src/pages/SesiNewPage.vue):
    - Added interactive `q-slider` components linked to numeric inputs for `bidang`, `manajerial`, `360`, `diklat`, `syarat`, and `potensi`.
    - Added multi-section visual distribution breakdown progress bar displaying percentage weight per dimension in distinct brand colors.
    - Added quick preset buttons (`Preset Default`, `Fokus Kompetensi`) and automatic weight normalization helper (`Normalize to 100%`).
- **Verification**:
  - `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0 clean.

## Definition of Done

- [x] Sliders and visual weight distribution bar implemented on `SesiNewPage.vue`.
- [x] Weight preset buttons working.
- [x] Total = 100% validation working.
- [x] `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0.
