# 006b-3b — Standar Form (`/standar/new`) — single-purpose

> **Status:** ✅ Done
> Umbrella: [006b](006b-admin-screens.md). Shared conventions there are canonical.

## Initial state

- API standar POST/PATCH/aktivasi exist (004b); kelompoks with default sets exist (006b-2). Scope ≈ 006a's single-screen ticket.

## Goal

The **Standar form** (U2.7, UI-SPEC-marked KOMPLEKS): create a standar version for one jabatan with per-block tab editing, save-draft, and activation.

## Shared conventions

- **Create vs edit (U2.7 "buat/edit"):** `/standar/new` creates (jabatan picker required, `copyFromActive`); `/standar/[id]/edit` edits an existing **draft** version (jabatan picker hidden, U2.7), loaded via `GET /api/standar/:id`, saved via PATCH. Active versions are not editable.
- **`copyFromActive` toggle** (default true): copies the active version as starting point; when none exists, Manajerial/360 defaults are copied from the Kelompok Jabatan at version creation (decision #31).
- **Manajerial/360 block:** defaults read-only from kelompok incl. `nilaiStandard` (1–5 decimal); **warning** when kelompok default unset; override toggles enable per-jabatan editing.
- **Diklat block:** per-row `modeKonten` toggle `daftar` (multi-value chips) / `deskripsi`; `kepentingan` dropdown (Penting/Mutlak, admin-only, decision #32c).
- **Syarat block:** 5 rows — pengalaman, pangkat, jenjang pendidikan, bidang ilmu, predikat SKP — text inputs + `kepentingan`.
- **Aktivasi:** `ConfirmDialog`; deactivates other versions (exactly one `aktif` per jabatan, enforced in 004b). Also available from the standar detail page (006b-3a).
- Save-draft with explicit save + dirty indicator (no autosave); per-block validation before save.

## Definition of done

- [x] **`/standar/new`** — U2.7: jabatan picker (required when new) + tabbed form (Profil, Bidang, Diklat, Syarat, Manajerial/360) via `StandarBlockForm`.
- [x] **`/standar/[id]/edit`** — U2.7 edit: load draft version, jabatan picker hidden, save via PATCH; active versions not editable.
- [x] `copyFromActive` start-state; draft save + indicator; per-block validation errors.
- [x] **Aktivasi** via `ConfirmDialog` → exactly one `aktif` per jabatan (also reachable from detail, 006b-3a).
- [x] `client.ts`: standar POST (with `copyFromActive`), PATCH, `POST /:id/aktivasi`.

## Files

- `src/pages/admin/StandarFormPage.vue`
- `src/components/admin/StandarBlockForm.vue`
- `src/api/client.ts` — standar mutations

## Acceptance tests

- Create standar for a jabatan → save draft → aktivasi: previously active version becomes inactive (confirmed via re-fetch).
- Edit mode (`/standar/[id]/edit`): draft loads, jabatan picker hidden, PATCH persists; active version rejects edit.
- `copyFromActive` mirrors active version; without one, Manajerial/360 defaults come from kelompok (with warning when unset).
- Override toggle enables per-jabatan `nilaiStandard` editing; defaults stay read-only otherwise.
- Block validation blocks save on incomplete required fields.
- `bun run check` + `bun run build` pass.
