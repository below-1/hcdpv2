# 004e — Pengguna List Endpoint (penilai picker)

> **Status:** ✅ Done (implemented in `f442f3e`)

## Initial state

- API skeleton + master-data + lifecycle + dashboard exist (004a/b/c/d).
- `repos.pengguna.listByRole(role)` exists (memory.ts) but no route exposes it — only `GET /api/pengguna/me`.

## Goal

Expose `GET /api/pengguna?role=penilai` so the admin **AssignForm** (006b-4) can populate the penilai picker. Same pattern as 004d: real query over the in-memory stores, storage swaps later in 007b.

## Shared conventions (resolved)

- **Contract:** new `penggunaListResponseSchema` — `Pengguna[]` (`{ id, nama, role }`).
- **Query:** `role` optional filter (validated against `RolePengguna`); default returns all users. `AssignForm` calls with `role=penilai`.
- **Role:** `X-Dev-Role` admin (penilai list is admin-only concern).
- Response validated by the contract schema; standard error shape.

## Definition of done

- [x] `penggunaListResponseSchema` added to `@hcdp/contract`.
- [x] `GET /api/pengguna` (with optional `?role=`) in `src/routes/pengguna.ts`, using `repos.pengguna.listByRole`.
- [x] Route test asserts seeded penilai (`u-1`, `u-2`) returned for `?role=penilai`.


## Files

- `packages/contract` — `penggunaListResponseSchema`
- `apps/api/src/routes/pengguna.ts`
- `apps/api/src/master.test.ts` (or new `pengguna.test.ts`)

## Acceptance tests

- `GET /api/pengguna?role=penilai` returns `u-1` + `u-2`, schema-valid; without `role` returns all users.
- Invalid `role` value → `VALIDATION`.
- `bun run check` + `bun run test` pass.
