# 028 — Theme Refinement: Distinction + Typography, Drop Accent Picker

> **Status:** ✅ Done

## Problem

App tampak "flat/out-of-place": surface token hampir identik (light 95-99% / dark 14-22%),
banyak card `flat` tanpa pemisahan, font Roboto generik, dan accent picker multi-variant
tidak dibutuhkan (primary = gold).

## Keputusan (hasil grill)

1. Tone: **refined official** — kontras tegas, gold satu-satunya aksen jenuh.
2. Tipografi: **Plus Jakarta Sans** (satu sans khas), ganti Roboto.
3. Hierarki surface: **kuat** — card-muted jelas lebih gelap, separator tegas, shadow card.
4. Primary button: solid gold + subtle shadow.
5. Scope: full app.
6. **Surface/teks true neutral (achromatic, chroma 0)** — tanpa residual gold/warm pada
   background, card, separator, teks, aksen, `$dark`. Gold hanya di `$primary` + box chips
   (data-viz) + garis accent header.

## Implemented Scope

- `index.html` — link Google Fonts Plus Jakarta Sans (400-800 + italic 400).
- `quasar.config.ts` — hapus extra `roboto-font`; hapus `theme.scss` dari css array.
- `css/quasar.variables.scss` — **true neutral system (chroma 0)**, light + dark:
  - Light: `$background` 96.5%, `$card` 100%, `$card-muted` 93%, `$separator` 85%,
    `$foreground` 13%, `$muted-foreground` 45%, `$subtle-foreground` 60%; `$accent`,
    `$dark`, `$dark-page`, `$primary-foreground` → neutral (13%).
  - Dark: `--hcdp-background` 13%, `card` 19%, `card-muted` 25%, `separator` 32%,
    `foreground` 95%, `muted` 62%, `subtle` 50% — semua `oklch(x% 0 0)`.
  - Gold ramp (`$gold-*`) & status colors dipertahankan (satu-satunya warna jenuh).
- `css/app.scss`:
  - `font-family` Plus Jakarta Sans (html/body + heading), `.eyebrow` utility (caps label).
  - `.q-card` shadow → `var(--hcdp-card-shadow)`; `.q-card--bordered` border →
    `var(--hcdp-separator)`.
  - `.block-section-header` — gold left bar 3px + separator bottom; `.text-h6` weight 800.
  - `.q-btn--unelevated:not(.q-btn--flat).bg-primary` — subtle gold lift shadow.
  - Header → `background-color: var(--hcdp-card)` + `border-bottom: 2px solid var(--q-primary)`
    (netral + garis gold).
  - `.block-card` border → `var(--hcdp-separator)` (netral; gold hanya di section bar).
  - Box chip teks → netral (`oklch(13%)` di gold terang, `oklch(97%)` di gold gelap).
- `BlockSectionHeader.vue` — class `block-section-header`.
- **Hapus accent picker:** `stores/theme.ts` → hanya `dark` (+persist `hcdp.theme`);
  `MainLayout.vue` → dropdown palette + swatch style dihapus; `css/theme.scss` dihapus;
  `data-theme`/`setAccent`/`ACCENT_OPTIONS` bersih.

## Definition of Done

- [x] Font Plus Jakarta Sans aktif, Roboto tidak dimuat.
- [x] Surface/card/header/button terpisah jelas di light & dark.
- [x] **Zero warm/gold residual** — semua neutral achromatic (chroma 0); gold hanya aksen.
- [x] Accent picker hilang; hanya toggle dark/light; primary tetap gold.
- [x] `bun run lint` & `bun run check` pass.
