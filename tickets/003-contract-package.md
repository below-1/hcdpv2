# 003 — `@hcdp/contract` (Zod API Schemas)

## Initial state

- `@hcdp/domain` already exists (ticket 002): entity types + scoring logic.
- No HTTP contract yet (request/response shapes) for the REST API.

## Goal

Create `packages/contract` (`@hcdp/contract`) — **the single source of truth for the wire format** of the entire Hono API, consumed by the backend (route validation + type inference) AND the frontend (response validation + typed fetch client). Full-stack Zod validation (decision: both sides).

Schemas reference entities in `@hcdp/domain`; do not duplicate enum definitions — import from domain when possible so there is a single domain source of truth.

## Definition of done

- Schema module per resource:
  - `asn.ts` — list, detail, import results.
  - `jabatan.ts` & `kelompok-jabatan.ts` — CRUD + set default competencies.
  - `standar.ts` — CRUD/version/activation, Bidang/Diklat/Syarat dimensions + Manajerial/360 override.
  - `sesi.ts` & `penugasan.ts` — create/manage session, assign (1:1, snapshot), status.
  - `penilaian.ts` — save label/nilaiKonversi per item (Bidang/Manajerial/360/Diklat/Syarat), submit assignment, finalize.
  - `import.ts` — upload TSV/CSV, `ImportBatch` summary.
  - `pengguna.ts` — role (for dev role switcher).
- Each module exports the Zod schema + inferred `z.infer` types.
- `package.json` `exports` points to raw `.ts` (source consumption).
- `bun run check` (tsc) passes.
