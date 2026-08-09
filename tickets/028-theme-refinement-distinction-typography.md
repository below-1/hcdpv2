# 028 — Theme Refinement: Distinction + Typography, Drop Accent Picker

> **Status:** ✅ Done

## Problem

App tampak "flat/out-of-place": surface token hampir identik (light 95-99% / dark 14-22%),
banyak card `flat` tanpa pemisahan, font Roboto generik, dan accent picker multi-variant
tidak dibutuhkan (primary = gold).

## Keputusan (hasil grill)

1. Tone: **refined official** — warm champagne/ink, gold accent, editorial tapi tenang.
2. Tipografi: **Plus Jakarta Sans** (satu sans khas), ganti Roboto.
3. Hierarki surface: **kuat** — card-muted jelas lebih gelap, separator lebih tegas, shadow card.
4. Primary button: solid gold + subtle shadow.
5. Scope: full app.

## Implemented Scope

- `index.html` — link Google Fonts Plus Jakarta Sans (400-800 + italic 400).
- `quasar.config.ts` — hapus extra `roboto-font`; hapus `theme.scss` dari css array.
- `css/quasar.variables.scss` — surface ramp diperkuat:
  - Light: `$background` 97.5→97%, `$card` 99→100%, `$card-muted` 95→93%, `$separator` 88→82%.
  - Dark: `--hcdp-card` 17→20%, `--hcdp-card-muted` 22→26%, `--hcdp-separator` 28→33%.
- `css/app.scss`:
  - `font-family` Plus Jakarta Sans (html/body + heading), `.eyebrow` utility (caps label).
  - `.q-card` shadow → `var(--hcdp-card-shadow)` (light `$shadow-surface` / dark kuat);
    `.q-card--bordered` border → `var(--hcdp-separator)`.
  - `.block-section-header` — gold left bar 3px + separator bottom; `.text-h6` weight 800.
  - `.q-btn--unelevated:not(.q-btn--flat).bg-primary` — subtle gold lift shadow.
- `BlockSectionHeader.vue` — class `block-section-header`.
- **Hapus accent picker:** `stores/theme.ts` → hanya `dark` (+persist `hcdp.theme`);
  `MainLayout.vue` → dropdown palette + swatch style dihapus; `css/theme.scss` dihapus;
  `data-theme`/`setAccent`/`ACCENT_OPTIONS` bersih.

## Definition of Done

- [x] Font Plus Jakarta Sans aktif, Roboto tidak dimuat.
- [x] Surface/card/header/button terpisah jelas di light & dark.
- [x] Accent picker hilang; hanya toggle dark/light; primary tetap gold.
- [x] `bun run lint` & `bun run check` pass.
