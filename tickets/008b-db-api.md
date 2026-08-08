# 008b — Potensi API & Repository

> **Status:** ✅ Done

## Goal

Implement Potensi methods on the repository interface (`apps/api/src/infra/memory.ts`), Hono API route handlers, batch CSV/Excel import/export endpoints, and 6-dimension aggregate scoring.

## Implemented

- Added `PenilaianPotensi` repo methods (`getPotensi`, `upsertPotensi`) to `PenilaianRepo` interface in `apps/api/src/domain/ports.ts`.
- Implemented `penilaianPotensi` Map and `getPotensi`/`upsertPotensi` in `apps/api/src/infra/memory.ts`.
- Implemented `GET /api/penugasan/:id/potensi` and `PUT /api/penugasan/:id/potensi` in `apps/api/src/routes/penilaian.ts`.
- Implemented `potensiBatchService` for CSV batch import and export in `apps/api/src/services/potensiBatch.ts`.
- Added `POST /api/sesi/:id/potensi/import` and `GET /api/sesi/:id/potensi/export` in `apps/api/src/routes/sesi.ts`.
- Updated ASN session results service to include `potensi` dimension score.
- Created unit tests in `apps/api/src/services/potensiBatch.test.ts`.
- All 141 tests and typechecks (`bun run check`) pass cleanly.

## Definition of done

- [x] Repository interface & in-memory implementation added to `infra/memory.ts`.
- [x] Route handlers for getting/saving individual Potensi ratings.
- [x] Route handlers for CSV/Excel batch import & export.
- [x] Session aggregate calculation updated to 6 dimensions.
- [x] API integration tests pass.

## Files

- `apps/api/src/domain/ports.ts`
- `apps/api/src/infra/memory.ts`
- `apps/api/src/services/potensiBatch.ts`
- `apps/api/src/services/potensiBatch.test.ts`
- `apps/api/src/services/penilaian.ts`
- `apps/api/src/routes/penilaian.ts`
- `apps/api/src/routes/sesi.ts`
- `packages/contract/src/penilaian.ts`
