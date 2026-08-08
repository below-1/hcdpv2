# 008c — Potensi Web UI & SPEC Update

> **Status:** ✅ Done

## Goal

Build Assessor input form in Sesi Penilaian, Admin batch import/export UI, and update `knowledges/SPEC.md`.

## Implemented

- Created `BlockPotensi.vue` component (`apps/web/src/components/penilaian/BlockPotensi.vue`) with 13 item inputs (`KB`..`ID`), range 0–100 integer rules, and live average score computation.
- Integrated Tab 6 (Potensi) in Assessor view `PenilaianDetailPage.vue` with auto-save & submit integration.
- Added Admin "Import Potensi" CSV upload dialog & "Export Potensi" download button in `SesiDetailPage.vue`.
- Updated `SesiRekapPage.vue` to include `Potensi` in aggregate columns.
- Added API client methods (`getPotensi`, `savePotensi`, `importPotensi`, `exportPotensiUrl`) in `apps/web/src/api/client.ts`.
- Updated `knowledges/SPEC.md` Glossary Section 2 to include the 6th dimension (`Potensi`).
- Verification passed: `bun run check` (vue-tsc), `bun test`, and `bun run build` (quasar build).

## Definition of done

- [x] Assessor form component for 13 Potensi inputs with validation.
- [x] Admin batch CSV import modal / file upload & export download.
- [x] Dimension score display updated to show 6 dimensions.
- [x] `knowledges/SPEC.md` updated.
- [x] `bun run check` + `bun run build` pass.

## Files

- `apps/web/src/components/penilaian/BlockPotensi.vue`
- `apps/web/src/pages/penilai/PenilaianDetailPage.vue`
- `apps/web/src/pages/SesiDetailPage.vue`
- `apps/web/src/pages/SesiRekapPage.vue`
- `apps/web/src/api/client.ts`
- `knowledges/SPEC.md`
