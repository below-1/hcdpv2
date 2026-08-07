# 006a — Penilai Screen (`/sesi/[id]/nilai`)

> **Status:** ⏳ Todo

## Initial state

- SPA shell + routing + typed API client exist (005); API penilaian lifecycle exists (004c).

## Goal

Implement the **assessment form** (UI-SPEC U2.10) with **live label preview** via `@hcdp/domain` (decision Q1-b) and full submit/reopen behavior.

## Shared conventions (resolved)

- **Live preview:** labels and dimension subtotals are computed **client-side** with `compareBidang`, `compareManajerial`, `syaratNilai`, `diklatNilai` from `@hcdp/domain` and update on every input change — **before** submit. On save, the server recomputes authoritatively; acceptance requires the two to be equal (decision Q1-b).
- **Consistency check:** on save success, the client re-fetches the assignment; any mismatch between the previewed and returned label/nilaiKonversi surfaces a warning (and indicates a bug).
- **`something wrong`:** rendered as an explicit option per item with a required `alasan` field.
- **`empty` (diklat) / "no requirement" (syarat):** derived from empty standard — row shows "syarat kosong"/"no requirement", excluded from required-to-submit, not penilai-editable.
- **Override & hint:** bidang labels adjustable, manajerial/360 override; when a manual/overridden label contradicts the input, show a **non-blocking hint**.
- **Draft & submit:** explicit "Simpan Draf" + dirty indicator (no autosave). Submit via `ConfirmDialog`; after submit the assignment is read-only; when reopened by admin (004c), inputs are **locked** and only labels editable.

## Definition of done

- [ ] `GET /api/penugasan/:id/penilaian`-driven form; sidebar list of own assignments (`GET /api/sesi/:id/penugasan` filtered by role) with per-ASN progress indicator.
- [ ] Five blocks:
  - [ ] 1. **Bidang** (8 rows) — 4-level `RatingScale` (`KURANG/CUKUP/BAIK/BAIK SEKALI`), reference `levelWajib`, auto label badge (`Diatas Standar`/`Sesuai Standar`/`Dibawah Standar -1/-2/-3`), label adjustable with conflict hint, `something wrong` + `alasan`.
  - [ ] 2. **Manajerial** (8 rows) — `RatingScale` slider 1–5 decimal, auto label vs `nilaiStandard`, override with conflict hint, `something wrong` + `alasan`.
  - [ ] 3. **360** (8 rows) — same interaction as Manajerial but visually distinct block/section so it is not confused (instrument differs, decision #32b).
  - [ ] 4. **Diklat Kompetensi** (3 rows) — shows standard (daftar/deskripsi) + ASN diklat data + `skalaNilai` (`Sesuai`/`Relevan`/`Tidak Sesuai`/`something wrong`), optional `catatan`; empty standard → "syarat kosong", excluded from required.
  - [ ] 5. **Syarat Jabatan** (5 rows) — per-item rules from decision #30: `pengalaman` & `bidangIlmu` manual; `pangkat` & `jenjangPendidikan` auto + override; `predikatSKP` auto full, read-only; `something wrong` + `alasan` for all; optional `catatan`; empty standard → "no requirement", excluded.
- [ ] Live dimension subtotal shown per block; inputs saved via `PUT /api/penugasan/:id/penilaian` (draft) and `POST /api/penugasan/:id/submit`.
- [ ] After submit: read-only; if reopened, inputs disabled, labels editable, re-submit path works.
- [ ] Empty state (no assignments), loading skeletons, error state with retry; pinia/composable state invalidation (re-fetch) after save/submit.

## Files

> Stack (ticket 005): Vue 3 + Quasar 2. Forms are built from Quasar widgets — `QBtnToggle`/`QSlider` (rating scales), `QSelect`/`QInput`, `QCard` blocks, `QDialog` (submit confirm), `QBadge` (labels), `QSkeleton` (loading), `QList` (assignment sidebar).

- `apps/web/src/pages/penilai/PenilaianPage.vue` (route `/sesi/:id/nilai`) + subcomponents:
  - `src/components/penilaian/AssignmentList.vue`, `BlockBidang.vue`, `BlockManajerial.vue`, `Block360.vue`, `BlockDiklat.vue`, `BlockSyarat.vue`, `ItemRow.vue`, `SomethingWrong.vue`
  - `src/lib/preview.ts` — thin wrapper mapping domain fns to per-item preview + dimension subtotal
  - `src/api/client.ts` — extend with penilaian endpoints + contract validation

## Acceptance tests

- **Preview == server (decision Q1-b):** for a seed assignment, a scripted session (browser/Playwright or API-driven UI test) fills every item, compares each live label/subtotal with the value returned by `PUT` save — equal for all items.
- Full five-dimension submit succeeds; partially-filled submit is blocked with inline per-item errors.
- Rows excluded from required (`empty`, no-requirement) submit cleanly without penilai input.
- `something wrong` requires `alasan` (save/submit blocked without it).
- Reopen state: inputs disabled, labels editable.
- Empty/loading/error states render; `bun run check` + `bun run build` pass.
