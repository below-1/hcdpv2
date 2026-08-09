# 022 — Review Jabatan Auto: Banner Theme

> **Status:** ✅ Done

## Problem

`apps/web/src/pages/JabatanAutoPage.vue` baris 8: banner `bg-info text-white` —
warna `info` biru Quasar bawaan, tidak sesuai tema gold/ink/stone.

## Scope

- Banner → warna tema `bg-stone-900 text-primary` (konsisten dgn banner
  SesiDetailPage ticket 020).

## Implemented Scope

- `apps/web/src/pages/JabatanAutoPage.vue` — banner `bg-info text-white` →
  `bg-stone-900 text-primary`.

## Definition of Done

- [x] Banner memakai warna tema, terbaca.
- [x] `bun run lint` & `bun run check` (vue-tsc) pass.
