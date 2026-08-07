# 004 — API Skeleton (Hono, In-Memory Store)

## Initial state

- `@hcdp/domain` + `@hcdp/contract` exist (tickets 002/003).
- No backend yet; no routes, CORS, or services.

## Goal

Create `apps/api` — a **Hono app that evolves, not a disposable mock** (decision: API skeleton with in-memory storage). Everything except the data layer is the final API; ticket 007 only swaps in-memory storage → Drizzle.

Skeleton contents:

1. Hono app + `hono/cors` (allow `CORS_ORIGIN`), mount all routes under `/api`.
2. Validate all requests/responses via `@hcdp/contract`.
3. **Storage-agnostic service** (runs on top of a repo interface, not a specific DB):
   - ASN import (parse TSV/CSV, upsert per NIP, job history, auto-create jabatan, `ImportBatch`).
   - ASN↔jabatan matching: normalization + exact match + auto-create (decision #32g).
   - Authoritative scoring recompute via `@hcdp/domain` on penilaian save.
4. Route-level rules: snapshot standar when an assignment is created, 1 ASN : 1 penilai, block assignment for ASN without an active standard (#32h), finalization result gating.
5. **In-memory stores** (repository pattern) + realistic **seed fixtures**.

## Definition of done

- `GET /api/health` → 200.
- All routes validated by `@hcdp/contract`; responses follow the contract shape.
- Save penilaian: backend recomputes label & number via `domain` and stores them (input value, final label, number, notes).
- Import produces a summary: new/updated/failed + `ImportBatch`; jabatan auto-created for ASN without a match.
- Assignment blocked for ASN without an active standard; standard snapshot locked when the assignment is created; exactly one penilai per ASN.
- CORS allows `CORS_ORIGIN`; app runs on `PORT` from env.
- Realistic seed fixtures cover all five scoring dimensions + edge cases: `something wrong`, `empty`, blocked assignment.
- `bun run check` passes; smoke test against real endpoints passes.
