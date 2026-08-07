# 006b-2 — Master Data: Kelompok Jabatan & Jabatan

> **Status:** ⏳ Todo
> Umbrella: [006b](006b-admin-screens.md). Shared conventions there are canonical.

## Initial state

- API master-data endpoints exist (004b): kelompok CRUD + `PUT /:id/kompetensi-default`, jabatan CRUD + `GET /auto`.

## Goal

Kelompok Jabatan management with default Manajerial/360 set (U2.4), and Jabatan list/detail + auto-create review (U2.5).

## Shared conventions

- **Kelompok defaults:** competency picker (from master kompetensi, manajerial/360) **plus `nilaiStandard` per item** (1–5 decimal); every item required before the kelompok is usable as a default. Defaults are **copied** into a standar version at creation (decision #31) — later edits don't affect existing standar.
- **Jabatan auto-create (decision #32g):** import-created jabatan carry a badge; `/jabatan/auto` lists unreviewed ones (confirm → clears `autoCreated` flag; or change kelompok).
- State patterns: loading skeleton, `EmptyState` + CTA, error; re-fetch after mutations.

## Definition of done

- [ ] **Kelompok (`/kelompok`)** — U2.4: CRUD + `DefaultKompetensiEditor` (picker + `nilaiStandard`), jumlah jabatan terkait; incompleteness blocks use-as-default.
- [ ] **Jabatan list (`/jabatan`)** — U2.5: kode, nama, kelompok, jumlah standar; auto-create badge; CTA "Buat Standar" (→ `/standar/new`, 006b-3b).
- [ ] **Jabatan detail (`/jabatan/[id]`)** — U2.5: info + standar versions list (versi, aktif badge, tanggal) linking to `/standar/[id]` (006b-3a).
- [ ] **Auto-review (`/jabatan/auto`)** — list auto-created jabatan; confirm (clears badge) / change kelompok.
- [ ] `client.ts`: kelompok POST/PATCH/DELETE + kompetensi-default, jabatan POST/PATCH.

## Files

- `src/pages/admin/KelompokPage.vue`, `JabatanListPage.vue`, `JabatanDetailPage.vue`, `JabatanAutoPage.vue`
- `src/components/admin/DefaultKompetensiEditor.vue`
- `src/api/client.ts` — master-data mutation endpoints

## Acceptance tests

- Kelompok CRUD round-trip; incomplete default set blocks use-as-default (validation error).
- Jabatan auto badge renders on list; `/jabatan/auto` confirm clears `autoCreated` (badge gone after re-fetch).
- Standar-count and detail version list render from existing data.
- `bun run check` + `bun run build` pass.
