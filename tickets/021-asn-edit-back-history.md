# 021 — ASN Edit: Back Button Navigate History

> **Status:** ✅ Done

## Problem

`apps/web/src/pages/AsnEditPage.vue` baris 20: tombol back `:to="/asn/${asnId}"`
navigasi hard-coded ke halaman detail — mengabaikan riwayat browser.

## Scope

- Tombol back arrow → `@click="router.back()"` (router sudah di-import baris 148).
- Tombol "Batal" (baris 138) tetap `:to="/asn/${asnId}"` — perilaku eksplisit, tak diubah.

## Implemented Scope

- `apps/web/src/pages/AsnEditPage.vue` — back arrow `:to` → `@click="router.back()"`.
- Tombol "Batal" tetap `:to="/asn/${asnId}"` (perilaku eksplisit, tak diubah).

## Definition of Done

- [x] Back arrow kembali ke halaman sebelumnya di riwayat.
- [x] `bun run lint` & `bun run check` (vue-tsc) pass.
