# 008b — Potensi API & Repository

> **Status:** ⏳ Todo

## Goal

Implement Potensi methods on the repository interface (`apps/api/src/infra/memory.ts`), Hono API route handlers, batch CSV/Excel import/export endpoints, and 6-dimension aggregate scoring.

## Specification

- **Repository Layer (`apps/api/src/infra/memory.ts`)**:
  - Store `penilaianPotensi` entries by `penugasanId`.
  - Add repository methods: `savePotensi`, `getPotensiByPenugasanId`, `batchUpsertPotensi`.
- **API Endpoints**:
  - `GET /api/sesi/:sesiId/penugasan/:penugasanId/potensi`
  - `POST /api/sesi/:sesiId/penugasan/:penugasanId/potensi`
  - `POST /api/sesi/:sesiId/potensi/import` (Batch CSV/Excel import: NIP + 13 keys `KB`..`ID`)
  - `GET /api/sesi/:sesiId/potensi/export` (Batch CSV/Excel export)
- **Aggregation**: Update API session scoring services to include `potensi` as the 6th dimension.

## Definition of done

- [ ] Repository interface & in-memory implementation added to `infra/memory.ts`.
- [ ] Route handlers for getting/saving individual Potensi ratings.
- [ ] Route handlers for CSV/Excel batch import & export.
- [ ] Session aggregate calculation updated to 6 dimensions.
- [ ] API integration tests (`apps/api/src/penilaian-route.test.ts`) pass.

## Files

- `apps/api/src/infra/memory.ts`
- `apps/api/src/routes/`
- `apps/api/src/services/`
