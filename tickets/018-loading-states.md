# 018 — Frontend Loading States

> **Status:** ⏳ Todo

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

## Scope

- `api/client.ts` — latency mock env.
- `layouts/MainLayout.vue` — route loading bar + switcher button spinner + dropdown skeleton.
- `components/SkeletonBlock.vue` (baru) — skeleton grid/stat.
- `pages/SesiRekapPage.vue` — skeleton grid (initial + reload), ganti spinner.
- `pages/DashboardPage.vue` — skeleton stat cards + tabel `:loading`.
- `pages/SesiDetailPage.vue` — `deletingId` (row disable) + status-change button `:loading`.
- `pages/StandarDetailPage.vue` — activate button `:loading`.
- `pages/KelompokJabatanPage.vue` — `deletingId` row disable.
- `pages/JabatanAutoPage.vue` — `savingId` row disable.
- `components/admin/AssignForm.vue` — q-select `:loading`/`:disable` + indicator standar check.

## Definition of Done

- [ ] Semua indicator loading terpasang.
- [ ] `bun run lint` & `bun run check` (vue-tsc) pass.
- [ ] QA manual: `VITE_API_LATENCY_MS=800 bun run dev`.
