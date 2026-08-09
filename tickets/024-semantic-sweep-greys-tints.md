# 024 — Semantic Sweep: Hardcoded Greys & Tints

> **Status:** ✅ Done

## Problem

~50 lokasi pakai warna Material hardcoded yang light-tuned & tidak adaptif:
`text-grey-8/7/6/5` (caption/label), `bg-grey-1` (9×), `bg-grey-9/10` (permukaan gelap:
drawer MainLayout, nav aktif, ItemRow, BlockDiklat), `bg-blue-1`, `bg-amber-1`.

## Scope

- Caption/label `text-grey-*` di atas permukaan → `text-muted`/`text-subtle` (via `--hcdp-muted-foreground`).
  Pertahankan `text-dark`/`text-white` pada banner berwarna (warning/positive/negative).
- Permukaan: `bg-grey-1` → `bg-card`/`bg-card-muted`; `bg-grey-9`/`bg-grey-10` (drawer,
  nav aktif, item rows) → `.bg-card` / semantic dark surface.
- **Pertahankan** (bukan bug): `bg-blue-1`/`bg-white` yang sudah `$q.dark`-conditional
  (`DiklatLiveCategoryEditor`), aksen Material (teal/purple), hex identitas dimensi
  (bobot bar SesiNewPage), `--q-primary` fallback SubResultSection.
- Audit per-page mode light tercatat di DoD.

## Implemented Scope

- **142 token swapped** di 37 file `*.vue`: caption `text-grey-8/7/6` → `text-muted`,
  `text-grey-5/4/3/2` → `text-subtle`; permukaan `bg-grey-1`/`bg-grey-2` → `bg-card-muted`,
  `bg-grey-9` → `bg-card`.
- `layouts/MainLayout.vue` — header/router-link `text-white` → `text-foreground`, drawer
  `bg-grey-9 text-white` → `bg-card text-foreground`, list `text-muted`, active-class →
  `bg-card-muted text-primary`, nav aktif → `bg-primary text-dark` (kontras fix).
- `ItemRow.vue` — dynamic `bg-grey-10` (conditional) → statis `bg-card` (dua mode).
- `AssignForm` / `SesiRekapPage` banner → semantic.
- **Dipertahankan (bukan bug):** ternary `$q.dark.isActive` (`DiklatLiveCategoryEditor`),
  ag-grid cell renderer grey di `<script>` (`SesiRekapPage`), `color`/`text-color` props,
  aksen Material (teal/purple), hex identitas dimensi, banner status berwarna.

## Definition of Done

- [x] Greys permukaan diganti semantic; caption pakai muted/subtle tokens.
- [x] Light mode siap (verifikasi saat ticket 025).
- [x] `bun run lint` & `bun run check` pass.
