# 013d — Interactive Weight Distribution Controls for Sesi New Page

> **Status:** 📝 Todo

## Goal

Replace raw numeric inputs for `bobotDimensi` on `SesiNewPage.vue` with interactive, linked slider controls, a visual percentage distribution progress bar, and preset buttons to make setting dimension weights effortless and error-free.

## Proposed Scope

- **Web UI (`apps/web`)**:
  - `SesiNewPage.vue`:
    - Add interactive sliders per dimension (`Bidang`, `Manajerial`, `360°`, `Diklat`, `Syarat`, `Potensi`).
    - Add visual distribution breakdown bar displaying percentage weight per dimension.
    - Add quick preset buttons ("Default (20/20/20/15/15/10)", "Equal (16.6%)").
    - Ensure total weight validation (= 100%) remains enforced.
- **Verification**:
  - Run `bun run check`, `bun run lint`, `bun run test`, `bun run build`.

## Definition of Done

- [ ] Sliders and visual weight distribution bar implemented on `SesiNewPage.vue`.
- [ ] Weight preset buttons working.
- [ ] Total = 100% validation working.
- [ ] `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0.
