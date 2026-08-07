# 006b-4 — Sesi, Penugasan & Finalisasi

> **Status:** ✅ Done
> Umbrella: [006b](006b-admin-screens.md). Shared conventions there are canonical.

## Initial state

- API sesi/penugasan/finalisasi endpoints exist (004c): sesi CRUD + `POST /:id/finalisasi`, penugasan POST/PATCH/DELETE.

## Goal

Sesi list/create/detail with the Penugasan tab (U2.8/U2.9) and Finalisasi (U2.11) — the operational tail of the admin flow.

## Shared conventions

- **Assign:** ASN without an active standar is blocked — show reason + link to the jabatan/standar (decision #32h); delete/replace penilai only while assignment is `belum`; re-import mid-session keeps existing snapshots. **Penilai picker** populated from `GET /api/pengguna?role=penilai` (**004e**).
- **Finalisasi:** only when `menunggu_finalisasi`; per-ASN **dimension subtotals are real** (bidang label summary, Manajerial/360 `nilaiKonversi` sums, diklat & syarat subtotals); "predikat akhir menyusul" placeholder (aggregation formula TBD).
- **Sesi lifecycle:** activate/deactivate (set `aktif`/`draft`); all-submitted → `menunggu_finalisasi` → CTA "Finalisasi".
- **Ringkasan tab:** content **TBD** (U2.9 underspecifies); provisional = per-ASN progress/subtotal summary.
- **`ResultSummary`** built here, shared with 006c (006c depends on this chunk).
- State patterns: loading skeleton, `EmptyState` + CTA, error; re-fetch after mutations.

## Definition of done

- [x] **Sesi list/create (`/sesi`, `/sesi/new`)** — U2.8: nama, periode, status (`StatusBadge`), progres; create → status `draft` → CTA to penugasan.
- [x] **Sesi detail (`/sesi/[id]`)** — U2.9: header + tabs **Penugasan** / **Ringkasan**.
  - [x] Penugasan: `AssignForm` (ASN + penilai 1:1 via 004e, snapshot auto), block reasons + link, progress table (ASN, penilai, `belum`/`disubmit`, block progress), delete/replace gating, re-import keeps snapshots.
  - [x] Ringkasan: per-ASN progress/subtotal summary (**TBD**, provisional).
  - [x] Sesi actions: set `aktif` / set `draft`; when all-submitted → status `menunggu_finalisasi` + **CTA "Finalisasi"** → `/sesi/[id]/finalisasi`.
- [x] **Finalisasi (`/sesi/[id]/finalisasi`)** — U2.11: per-ASN block/subtotal summary via `ResultSummary`, finalize action (`ConfirmDialog` → `selesai`); blocked unless `menunggu_finalisasi`.
- [x] `client.ts`: sesi POST/PATCH, penugasan POST/PATCH/DELETE, `POST /:id/finalisasi`.

## Files

- `src/pages/admin/SesiListPage.vue`, `SesiFormPage.vue`, `SesiDetailPage.vue`, `FinalisasiPage.vue`
- `src/components/admin/AssignForm.vue`, `ResultSummary.vue` (shared with 006c)
- `src/api/client.ts` — sesi/penugasan/finalisasi endpoints

## Acceptance tests

- Assign ASN without active standar → block reason + link rendered; cannot assign. Penilai picker lists seeded penilai (004e).
- Delete/replace penilai blocked once `disubmit`; allowed while `belum`.
- Re-import mid-session: existing penugasan keep old snapshot (verified via detail re-fetch).
- Set `aktif`/`draft` transitions; when all-submitted → `menunggu_finalisasi` + CTA "Finalisasi" rendered.
- Finalisasi page reachable only at `menunggu_finalisasi`; subtotals render for all five dimensions; "predikat akhir menyusul" placeholder; finalize sets `selesai`.
- `bun run check` + `bun run build` pass.
