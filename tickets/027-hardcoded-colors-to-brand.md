# 027 — Move Hardcoded Colors to Brand Colors

> **Status:** ✅ Done

## Problem

Sisa warna hardcoded (Material palette / hex / rgba) yang tidak mengikuti brand theme
(accent switcher): hex dimensi bobot bar, chip diklat biru/teal/purple, banner `bg-info`,
badge `blue`, `text-amber-10`, `color="secondary"`, `rgba(245,158,11,0.06)`, `text-white`
di atas `bg-primary` (kontras).

## Scope

- `SesiNewPage.vue` — baris distribusi bobot + dot dimensi → tint `--q-primary` via
  `color-mix` (6 step alpha); slider → `color="primary"`; track rgba → `var(--hcdp-separator)`;
  tombol preset `color="secondary"` → `color="dark"`; hapus `quasarColor`/hex `color`.
- Chip diklat (teknis/manajerial/fungsional): `blue-1`, `teal-1/teal-9`, `purple-1/purple-9`
  di `AsnDetailPage.vue`, `ProfilSayaPage.vue`, `StandarDetailPage.vue` → `color="primary" text-color="dark"`;
  `chip-color` teal/purple/amber-9 di `AsnEditPage.vue` → hapus (default primary).
- Banner `bg-info` → brand: `ImportPreview.vue` (kartu ASN Diupdate) → `bg-primary text-dark`;
  `FinalisasiPage.vue` + `PenilaianDetailPage.vue` (notice reopen) → `bg-card text-primary`.
- `ResultCard.vue` — badge `blue` → `positive`; `text-amber-10` → `text-primary`.
- `ImportDropzone.vue` — `bg-primary text-white` (drag) → `text-dark` (kontras fix).
- `SesiRekapPage.vue` — `rgba(245,158,11,0.06)` → `color-mix(in oklch, var(--q-primary) 6%, transparent)`.
- Pertahankan: `--q-primary` fallback hex, `#fff` teks di chip status, ternary dark/light
  `DiklatLiveCategoryEditor`, warna status positive/warning/negative, netral grey.

## Implemented Scope

- `SesiNewPage.vue` — baris distribusi bobot → `v-for` atas `dimensions` + tint
  `color-mix(in oklch, var(--q-primary) N%, transparent)` (6 step alpha 1→0.2); dot badge
  pakai `tint()`; slider → `color="primary"`; track rgba → `var(--hcdp-separator)`;
  tombol preset `color="secondary"` → `color="dark"`; `quasarColor`/hex `color` dihapus.
- Chip diklat/kompetensi → `color="primary" text-color="dark"`: `AsnDetailPage.vue`
  (3), `ProfilSayaPage.vue` (3), `StandarDetailPage.vue`; `chip-color` teal/purple/amber-9
  di `AsnEditPage.vue` dihapus (default primary); `DiklatLiveCategoryEditor.vue` chip
  `text-color="white"` → `dark`.
- Banner `bg-info` → brand: `ImportPreview.vue` (ASN Diupdate) → `bg-primary text-dark`;
  `FinalisasiPage.vue` + `PenilaianDetailPage.vue` (reopen) → `bg-card text-primary`.
- `ResultCard.vue` — badge `blue` → `positive`; `text-amber-10` → `text-primary`.
- `ImportDropzone.vue` — `bg-primary text-white` (drag) → `text-dark` (kontras).
- `SesiRekapPage.vue` — `rgba(245,158,11,0.06)` → `color-mix` primary 6%.
- `SesiDetailPage.vue` — tombol Import/Export Potensi `color="purple-4"` → `primary`.
- `DiklatLiveCategoryEditor.vue` — ternary `bg-grey-9`/`bg-blue-1` & `bg-white` →
  statis `bg-card-muted`/`bg-card` (semantic adaptif).
- Pertahankan: `--q-primary` fallback hex, `#fff` teks chip status, ag-grid
  `ag-theme-quartz(-dark)`, warna status positive/warning/negative, netral grey,
  shadow rgba token.

## Definition of Done

- [x] Tidak ada Material color prop (teal/purple/blue/amber/secondary) di `*.vue`.
- [x] Tidak ada hex/rgba user-space (selain fallback `--q-primary`, `#fff` status chip).
- [x] Kontras `bg-primary text-dark` benar.
- [x] `bun run lint` & `bun run check` pass.
