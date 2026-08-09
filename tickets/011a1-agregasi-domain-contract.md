# 011a1 — Aggregation Domain & Contract Math

> **Status:** ✅ Done
> **Parent:** [011a-agregasi-nilai.md](file:///home/jorda/hcdpv2/tickets/011a-agregasi-nilai.md)

## Goal

Define pure score aggregation domain logic and Zod validation schemas for per-sesi dimension weights and results.

## Implemented Scope

- Domain (`packages/domain`):
  - Added `BobotDimensi`, `DEFAULT_BOBOT_DIMENSI`, `HasilDimensiAgregasi`, `HasilAgregasi` in [types.ts](file:///home/jorda/hcdpv2/packages/domain/src/types.ts).
  - Created [agregasi.ts](file:///home/jorda/hcdpv2/packages/domain/src/scoring/agregasi.ts): pure `aggregatePenilaian` engine (achievable max calculation, empty diklat exclusion, normalized score calculation, Option M null policy).
  - Created [agregasi.test.ts](file:///home/jorda/hcdpv2/packages/domain/src/scoring/agregasi.test.ts) (49/49 domain unit tests passing).
- Contract (`packages/contract`):
  - Created [agregasi.ts](file:///home/jorda/hcdpv2/packages/contract/src/agregasi.ts): `bobotDimensiSchema` (sum=100%, >0), `updateSesiBobotSchema`, `agregasiResponseSchema`.
  - Extended [sesi.ts](file:///home/jorda/hcdpv2/packages/contract/src/sesi.ts) and [penilaian.ts](file:///home/jorda/hcdpv2/packages/contract/src/penilaian.ts) with `bobotDimensi`, `agregasi`, and `skor.final`.
  - Created [agregasi.test.ts](file:///home/jorda/hcdpv2/packages/contract/src/agregasi.test.ts) (43/43 contract tests passing).

## Definition of Done

- [x] Domain implementation & unit tests.
- [x] Contract schemas & validation tests.
- [x] `bun run check` & `bun run test` pass.
