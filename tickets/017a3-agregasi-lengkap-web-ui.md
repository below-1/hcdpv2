# 017a3 — Kategori Potensi & Box: Web UI

> **Status:** ⏳ Todo
> **Parent:** [017-agregasi-lengkap.md](file:///home/jorda/hcdpv2/tickets/017-agregasi-lengkap.md)

## Goal

Tampilkan kategori potensi + box (label Indonesia, warna intensitas gold) di rekap,
detail penilaian, dan dashboard.

## Scope

- **`api/client.ts`**: pakai schema contract yang diperbarui (respons rekap/agregasi/
  dashboard otomatis tervalidasi via `@hcdp/contract`).
- **`css/quasar.variables.scss`**: skala 9 tingkat warna intensitas dari `$primary`
  (gold) — box 1 paling terang → box 9 paling gelap (campur primary dengan putih/ink,
  sesuaikan dark mode). Baca design tokens sebelum menulis style.
- **Rekap page**: kolom `Kategori Potensi` + kolom `Box` (chip label, background sesuai
  intensitas box).
- **Detail penilaian / hasil ASN**: tampilkan kategori potensi + box label chip.
- **Dashboard**: grid distribusi box 1–9 (warna intensitas + jumlah ASN) dari
  `distribusiBox`.

## Definition of Done

- [ ] Skala warna + chip component.
- [ ] Rekap, detail penilaian, dashboard render field baru.
- [ ] `bun run lint` & `bun run check` (vue-tsc) pass.
