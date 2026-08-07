# 004c — Penugasan & Penilaian (Sesi, Assign, Scoring, Submit, Finalize)

> **Status:** ✅ Done (implemented in `6dea6d7`)

## Initial state

- Import & master-data endpoints exist (004b).
- No sesi / penugasan / penilaian lifecycle yet.

## Goal

Implement the **assessment lifecycle**: sesi management, penugasan (assignment) with snapshot and 1:1 rule, penilaian save/submit/reopen with **authoritative recompute via `@hcdp/domain`**, and finalization. All against in-memory stores; storage swaps in 007b.

## Shared conventions (resolved)

- **Sesi transitions:** `draft` → `aktif` → `menunggu_finalisasi` → `selesai`. `menunggu_finalisasi` is **derived**: all assignments `disubmit`. Admin actions: activate/deactivate (`PATCH /api/sesi/:id`), finalize (`POST /api/sesi/:id/finalisasi` — only from `menunggu_finalisasi`).
- **Penugasan status:** `belum` → `disubmit`.
- **Snapshot:** at assignment creation, snapshot the ASN's active standar → `standarSnapshotId`. Re-import during a session **does not** change existing assignments (only new ones follow the latest jabatan).
- **Blocking (decision #32h):** ASN without an active standar → assignment rejected with error `BLOCKED`, `message` with reason + `details.jabatanId`.
- **1:1 (decision #16):** exactly one penilai per ASN within a sesi; a second assignment → `CONFLICT`.
- **Penilaian recompute is authoritative:** every save recomputes label & `nilaiKonversi` from stored input via `@hcdp/domain` and persists `{ input, labelFinal, nilaiKonversi, alasan, catatan }`. Frontend preview (006a) must match it (decision Q1-b).
- **`empty` (diklat) / "no requirement" (syarat):** derived from empty standard at load; excluded from required-to-submit; persisted as `skalaNilai: 'empty'` (diklat) / auto lowest value (syarat).
- **Reopen:** `POST /api/penugasan/:id/buka-kembali` (admin) — status back to `belum`, **input value locked, label-only editable** until next submit.

## Definition of done

- [x] `src/services/sesi.ts` — CRUD, activate/deactivate, derived `menunggu_finalisasi`, finalization (writes `finalizedAt`, sets `selesai`).
- [x] `src/services/penugasan.ts` — assign ASN+penilai (1:1, snapshot, block-no-standard), list, delete while `belum`, change penilai.
- [x] `src/services/penilaian.ts` — build full assessment context (snapshot standar + ASN data + current values incl. derived `empty`/no-requirement); save draft with recompute; submit (validates all required items); reopen.
- [x] Route modules wired for the 003 inventory: sesi, penugasan, penilaian — all request/response validated by contract.
- [x] Result visibility gating: ASN-facing endpoints (used by 006c) return results **only** after finalization, else `NOT_FOUND`.
- [x] Scoring recompute uses only `@hcdp/domain` (no duplicated conversion tables in the API).

## Files

- `src/services/sesi.ts`, `src/services/penugasan.ts`, `src/services/penilaian.ts`
- `src/routes/sesi.ts`, `src/routes/penugasan.ts`, `src/routes/penilaian.ts`
- `src/services/*.test.ts` — service tests.

## Acceptance tests

- **Recompute consistency:** for each seed assignment, save a full five-dimension assessment via the service, then read back — every stored `labelFinal`/`nilaiKonversi` equals the `@hcdp/domain` output for the same inputs; per-dimension subtotals match §5.12.3 (Bidang **15**, Manajerial/360 **20**, Diklat **7**, Syarat **120**).
- Block-without-standard: assigning the seeded ASN with no active standar → error `BLOCKED` + `details.jabatanId`.
- 1:1: assigning a second penilai to an already-assigned ASN in the same sesi → `CONFLICT`.
- Submit blocked when a required item is missing; passes when all filled (excluding derived `empty`/no-requirement rows).
- Reopen: status back to `belum`; a subsequent save with a changed input value keeps the original input and only updates the label.
- Finalization: `POST /api/sesi/:id/finalisasi` rejected before all assignments `disubmit`; after, `selesai` with `finalizedAt`; results endpoint returns 404 before and 200 after.
- `bun run check` + `bun run test` pass.
