# 023 — Theme-Ready Surface Utilities

> **Status:** ✅ Done

## Problem

Banyak class warna custom yang dipakai di template tapi **tidak punya CSS sama sekali** —
terverifikasi dgn compile `quasar/src/css/index.sass` + variabel app pakai `sass`: 0 rule
diemit. Quasar core hanya generate palette Material + brand colors, bukan class custom.

Class mati: `bg-stone-900`, `bg-stone-800`, `bg-card`, `bg-card-muted`, `text-foreground`,
`bg-gold-*`, `bg-ink-*`, prop `color="stone"`.

**Akibat:** ticket 020/022 banner (`bg-stone-900`) saat ini transparan (fix tidak berlaku),
tab bar PenilaianDetailPage, box SubResultSection, chip `color="stone"` tak bertema.

## Scope

- `apps/web/src/css/app.scss` — definisikan utility semantic berbasis `--hcdp-*` vars:
  `.bg-card`, `.bg-card-muted`, `.text-foreground`, `.text-muted` (otomatis adaptif
  light/dark via `:root` + `.body--dark` yang sudah ada).
- Ganti class mati di template → semantic:
  - Banner: `SesiDetailPage.vue:92`, `JabatanAutoPage.vue:8` → `.bg-card`
  - `PenilaianDetailPage.vue:64,227,237` (tabs bar, header aggregasi, kartu kategori) → `.bg-card`/`.bg-card-muted`
  - `SubResultSection.vue` box `bg-stone-900`/`bg-stone-800` → `.bg-card`/`.bg-card-muted`
    (intent teks putih dipertahankan sesuai konteks)
  - Prop `color="stone"`: `ItemRow.vue:10`, `BlockSyarat.vue:45`, `PenilaianHeaderBar.vue:38` → `color="dark"`
  - `BlockSectionHeader.vue:4`, `BlockPotensi.vue:28` → semantic

## Implemented Scope

- `apps/web/src/css/app.scss` — utility `.bg-card`, `.bg-card-muted`, `.text-foreground`,
  `.text-muted`, `.text-subtle` berbasis `--hcdp-*`; tambah `--hcdp-subtle-foreground`
  di `:root` (app.scss) + `.body--dark` (quasar.variables.scss).
- Ganti class mati → semantic:
  - Banner `SesiDetailPage.vue` & `JabatanAutoPage.vue` → `.bg-card` (bg nyata, fix 020/022 berlaku).
  - `PenilaianDetailPage.vue` tabs bar (→ `text-muted bg-card`), header agregasi, kartu kategori → `.bg-card`.
  - `SubResultSection.vue` — kartu hasil → `bg-card text-foreground`, callout → `bg-card-muted`,
    caption `text-grey-*` → `text-muted`/`text-foreground`/`text-subtle`.
  - `color="stone"` → `color="dark"`: `ItemRow.vue`, `BlockSyarat.vue`, `PenilaianHeaderBar.vue`.
  - `BlockSectionHeader.vue` — tone stone → `bg-card text-foreground`; tone teal dipertahankan.
  - `BlockPotensi.vue` item-card → `bg-card`.

## Definition of Done

- [x] Semua class mati terhapus; utility semantic terdefinisi (terverifikasi compile sass).
- [x] Banner 020/022 punya background sungguhan.
- [x] `bun run lint` & `bun run check` pass.
