# 018 — Frontend Loading States

> **Status:** ✅ Done

## Goal

Loading indicators di semua permukaan web yang berinteraksi dengan API: initial load (spinner
detail / skeleton heavy / native q-table overlay), per-action indicators, route-level loading
bar, dan mock latensi dev untuk QA.

## Keputusan (hasil clarifikasi)

- **Style:** detail pages → full-page spinner (existing). Skeletons hanya utk rekap + dashboard.
  List tables → native q-table `:loading` overlay (existing, dashboard ditambahkan).
- **Latency mock:** `VITE_API_LATENCY_MS` (default `0` = off) di `api/client.ts` `request()`,
  delay = base + random jitter (0–400ms).
- **Route bar:** Quasar `QLoadingBar` start/stop pada navigasi di `MainLayout`.
- **Shared:** `SkeletonBlock.vue` (`variant='grid'` / `'stat'`), dipakai rekap + dashboard.
- **Per-action:** semua mutation gap di-disable + spinner; row action cell disabled penuh saat
  pending (cegah double-click lintas tombol).

## Implemented Scope

- `api/client.ts` — `VITE_API_LATENCY_MS` mock (base + random jitter 0–400ms) di `request()`.
- `layouts/MainLayout.vue` — `QLoadingBar` route bar; switcher button `:loading` + skeleton rows dropdown.
- `components/SkeletonBlock.vue` (baru) — `variant='grid'` (rekap) & `'stat'` (dashboard cards).
- `pages/SesiRekapPage.vue` — skeleton grid di `.rekap-grid` (initial + reload), spinner root dihapus.
- `pages/DashboardPage.vue` — skeleton stat cards + tabel `:loading`, ganti full-page spinner.
- `pages/SesiDetailPage.vue` — `changingStatus` (status button) + `deletingId` (row actions disable+spinner).
- `pages/StandarDetailPage.vue` — `activating` pada tombol Aktifkan.
- `pages/KelompokJabatanPage.vue` — `deletingId` row disable + spinner.
- `pages/JabatanAutoPage.vue` — `savingId` row disable + spinner (kelompok select + konfirmasi).
- `components/admin/AssignForm.vue` — q-select `:loading`/`:disable` saat list load; banner spinner cek standar aktif.
- `README.md` — dokumentasi `VITE_API_LATENCY_MS`.

## Definition of Done

- [x] Semua indicator loading terpasang.
- [x] `bun run lint` & `bun run check` (vue-tsc) pass.
- [x] QA manual: `VITE_API_LATENCY_MS=800 bun run dev`.
