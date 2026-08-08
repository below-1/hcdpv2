# 008c — Potensi Web UI & SPEC Update

> **Status:** ⏳ Todo

## Goal

Build Assessor input form in Sesi Penilaian, Admin batch import/export UI, and update `knowledges/SPEC.md`.

## Specification

- **Assessor UI**: 13 integer inputs (0–100) using acronym labels (`KB`..`ID`). Display live computed average score.
- **Admin UI**: Batch upload (CSV/Excel) button + Export download button in Sesi Penilaian management.
- **Documentation**: Update `knowledges/SPEC.md` (§2 Glossary, §4 Schema, §4.12 Scoring) for `potensi`.

## Definition of done

- [ ] Assessor form component for 13 Potensi inputs with validation.
- [ ] Admin batch CSV import modal / file upload & export download.
- [ ] Dimension score display updated to show 6 dimensions.
- [ ] `knowledges/SPEC.md` updated.
- [ ] `bun run check` + `bun run build` pass.

## Files

- `apps/web/src/pages/`
- `apps/web/src/components/`
- `knowledges/SPEC.md`
