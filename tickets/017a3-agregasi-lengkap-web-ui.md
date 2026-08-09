# 017a3 — Kategori Potensi & Box: Web UI

> **Status:** ✅ Done
> **Parent:** [017-agregasi-lengkap.md](file:///home/jorda/hcdpv2/tickets/017-agregasi-lengkap.md)

## Goal

Tampilkan kategori potensi + box (label Indonesia, warna intensitas gold) di rekap,
detail penilaian, dan dashboard.

## Implemented Scope

- **Enabler backend** (dalam ticket ini): `hasilSesiSchema` (contract) + `getHasilForAsn`
  (api) gain `kategoriPotensi` + `box` — dibutuhkan surface hasil ASN.
- **`css/app.scss`**: skala `--hcdp-box-1..9` (gold ramp 100→900) + fg (ink-950 untuk 1–4,
  ink-50 untuk 5–9) + class `.box-chip`, `.box-chip-sm`, `.box-chip-N`. Vars di `:root`,
  warna dari token `$gold-*` / `$ink-*`.
- **`components/BoxChip.vue`** (baru): chip label Indonesia via `BOX_LABEL`.
- **Rekap page** (`SesiRekapPage.vue`): kolom `Kategori Potensi` + kolom `Box` (chip warna,
  pinned right di samping `Skor Akhir`), cellRenderer ag-grid.
- **Hasil ASN** (`ResultCard.vue`): kategori potensi + `BoxChip` di bawah skor.
- **Dashboard** (`DashboardPage.vue`): grid `Distribusi Box Kategorisasi` — 9 tile warna
  intensitas + jumlah ASN dari `distribusiBox`.

## Definition of Done

- [x] Skala warna + chip component.
- [x] Rekap, hasil penilaian, dashboard render field baru.
- [x] `bun run lint` & `bun run check` (vue-tsc) pass.
