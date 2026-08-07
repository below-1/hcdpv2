# 004d — Dashboard Stats Endpoint (mock, provisional)

> **Status:** ✅ Done (implemented in `9ba95d8`)

## Initial state

- API skeleton + import/master-data + penugasan/penilaian exist (004a/b/c).
- No stats route exists. The admin Dashboard (006b-1) needs U2.1 data.

## Goal

Provide `GET /api/dashboard` — a **provisional mock** stats endpoint for the admin Dashboard (U2.1): StatCard counts + latest-sesi list. Counts are computed from the in-memory stores (seed-truthful, not hardcoded); the aggregation logic is provisional and is replaced by the real formula/repo-backed version after 007 swaps in Drizzle — the contract stays stable, so the web side needs zero rework.

## Shared conventions (resolved)

- **Contract:** new `dashboardResponseSchema` in `@hcdp/contract`:
  `{ jumlahAsn, sesiAktif, penugasanDisubmit, menungguFinalisasi, sesiTerbaru: [{ id, nama, periode, status, progres }] }`.
- **Semantics:** counts derived from ports (ASN count; sesi with status `aktif`; penugasan `disubmit`; sesi at `menunggu_finalisasi`); `sesiTerbaru` = most recent sesi with per-sesi assignment progress.
- **Role:** `X-Dev-Role` admin; penilai sees the same summary (U2.1 lists both roles).
- Response validated by the contract schema like every other route; errors use the standard `{ error: { code, message, details? } }` shape.

## Definition of done

- [x] `dashboardResponseSchema` added to `@hcdp/contract`.
- [x] `src/services/dashboard.ts` — counts + latest-sesi progress from repository ports.
- [x] `src/routes/dashboard.ts` mounted under `/api` at `/api/dashboard`, response validated.
- [x] Service tests assert seed-truthful counts.


## Files

- `packages/contract` — `dashboardResponseSchema`
- `apps/api/src/services/dashboard.ts`, `apps/api/src/routes/dashboard.ts`
- `apps/api/src/services/dashboard.test.ts`

## Acceptance tests

- `GET /api/dashboard` returns a payload validating against `dashboardResponseSchema`.
- Counts match the seed (e.g. 5 ASN, 1 `sesiAktif`, 1 penugasan `disubmit`, sesi `menunggu_finalisasi` as seeded); `sesiTerbaru` lists most recent sesi with progress.
- `bun run check` + `bun run test` pass.
