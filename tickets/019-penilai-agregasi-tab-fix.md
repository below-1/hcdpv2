# 019 — Penilaian Detail: Aggregasi Tab Fix (Badge + Number Format)

> **Status:** ✅ Done

## Goal

Perbaiki tab Aggregasi di `apps/web/src/pages/penilai/PenilaianDetailPage.vue`:
badge nilai total tak terbaca, dan format angka tabel maksimal 3 desimal.

## Problems

- **Badge (baris 127-129):** `color="accent" text-color="white"`. `$accent` bernilai
  light ivory (`oklch(96% 0.015 85)` di `quasar.variables.scss`), teks putih → kontras
  hilang, tak terbaca.
- **Tabel agregasi (baris 263-275):** `totalNilai`, `achievableMax`, `weight` ditampilkan
  mentah (float panjang); `normalized` paksa 1 desimal, `weightedScore` paksa 2 desimal.
  Ingin seragam: maksimal 3 desimal, trailing zero dihapus.

## Scope

- Badge aggregasi → `color="primary" text-color="dark"` (konsisten dgn 6 tab lain).
- Helper lokal `fmtMax3(n)` — `Number(n.toFixed(3))` (strip trailing zero) —
  dipakai utk `dim.totalNilai`, `dim.achievableMax`, `(dim.normalized * 100)`,
  `dim.weight`, `dim.weightedScore`.

## Implemented Scope

- `apps/web/src/pages/penilai/PenilaianDetailPage.vue`:
  - Badge aggregasi → `color="primary" text-color="dark"` (konsisten dgn 6 tab lain).
  - Helper lokal `fmtMax3()` — `Number(n.toFixed(3)).toString()` (max 3 desimal,
    trailing zero strip) — dipakai utk `final` (badge), `dim.totalNilai`,
    `dim.achievableMax`, `(dim.normalized * 100)`, `dim.weight`, `dim.weightedScore`.

## Definition of Done

- [x] Badge terbaca (bg gold, teks gelap).
- [x] Semua angka tabel maks 3 desimal, tanpa trailing zero.
- [x] `bun run lint` & `bun run check` (vue-tsc) pass.
