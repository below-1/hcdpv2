# 008a — Potensi Domain & Contract

> **Status:** ✅ Done

## Goal

Add `potensi` domain types, enum extensions, 13-item average calculation, and Zod API contract schemas.

## Implemented

- Added `potensi` to `DIMENSI` enum and exported `POTENSI_ITEM_KEYS` (`KB`, `KK`, `MM`, `PK`, `POL`, `TEG`, `PD`, `KD`, `TAAT`, `SE`, `DTS`, `MB`, `ID`) in `@hcdp/domain`.
- Added `PenilaianPotensi` interface in `@hcdp/domain`.
- Implemented `scorePotensi` scoring function (`avg(13 items)`, range 0–100 integer checks) in `@hcdp/domain`.
- Created unit test suite in `packages/domain/src/scoring/potensi.test.ts`.
- Updated Zod schemas in `@hcdp/contract`: `potensiItemKeySchema`, `penilaianPotensiSchema`, `savePotensiSchema`, and added `potensi` to `saveHasilDimensiMapSchema`, `skorDimensiSchema`, and `assessmentContextSchema`.
- Updated contract unit tests in `packages/contract/src/penilaian.test.ts`.
- All type checks (`bun run check`) and unit tests (`bun test`) passing.

## Definition of done

- [x] `@hcdp/domain`: Export `POTENSI_ITEM_KEYS`, `PotensiItemKey`, updated `DIMENSI`, and `scorePotensi`.
- [x] `@hcdp/contract`: Export `penilaianPotensiSchema` and endpoint schemas.
- [x] Unit tests for `scorePotensi` (range validation, integer check, average calculation).
- [x] `bun run check` passes.

## Files

- `packages/domain/src/enums.ts`
- `packages/domain/src/types.ts`
- `packages/domain/src/scoring/potensi.ts`
- `packages/domain/src/scoring/potensi.test.ts`
- `packages/domain/src/index.ts`
- `packages/contract/src/penilaian.ts`
- `packages/contract/src/penilaian.test.ts`
- `apps/api/src/services/penilaian.ts`
