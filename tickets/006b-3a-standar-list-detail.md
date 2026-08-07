# 006b-3a — Standar list & detail

> **Status:** ✅ Done
> Umbrella: [006b](006b-admin-screens.md). Shared conventions there are canonical.

## Initial state

- API standar endpoints exist (004b): `GET /api/standar`, `GET /api/standar/:id` (already wired in `client.ts`).

## Goal

Standar list + read-only detail per jabatan (U2.6). Read-only — the form is 006b-3b.

## Shared conventions

- List: jabatan, active-version indicator (`StatusBadge`), tanggal; CTA "Buat Standar" (→ `/standar/new`, 006b-3b).
- Detail (read): blocks — Profil ikhtisar, Bidang, Diklat Kompetensi, Syarat Jabatan, Manajerial/360 (default vs override).
- State patterns: loading skeleton, `EmptyState` + CTA, error; re-fetch after mutations.

## Definition of done

- [x] **List (`/standar`)** — U2.6: jabatan, versi aktif, tanggal; CTA "Buat Standar".
- [x] **Detail (`/standar/[id]`)** — U2.6: read-only render of all five blocks with `nilaiStandard` where relevant; active badge.
- [x] **Aktivasi CTA** on detail for **draft** versions (`ConfirmDialog`, `POST /api/standar/:id/aktivasi`, deactivates other versions).
- [x] **Edit CTA** on detail for draft versions → `/standar/[id]/edit` (006b-3b).
- [x] `client.ts`: wire standar list/detail schemas + `POST /:id/aktivasi`.

## Files

- `src/pages/admin/StandarListPage.vue`, `StandarDetailPage.vue`

## Acceptance tests

- List renders active-version badge per jabatan; empty + loading + error states.
- Detail renders all blocks read-only; active version flagged.
- Draft version: aktivasi CTA prompts `ConfirmDialog` and deactivates other versions (re-fetch); Edit CTA links to `/standar/[id]/edit`.
- `bun run check` + `bun run build` pass.
