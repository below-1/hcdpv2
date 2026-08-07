# 007b — Repository Implementations + Wiring

> **Status:** ⏳ Todo

## Initial state

- Drizzle schema + migration exist (007a); services still run on in-memory stores (004a–004c).

## Goal

Replace the in-memory repositories with **real Drizzle implementations** and wire all routes to the DB. The skeleton and services are not discarded — only storage is swapped (decision: evolve, don't rewrite).

## Shared conventions (resolved)

- **No in-memory store remains:** delete `src/infra/memory.ts`; every port from 004a has a Drizzle implementation.
- **Services unchanged:** import/matching/jabatan/kelompok/standar/sesi/penugasan/penilaian logic stays as-is; only the port adapters change.
- **Seeds:** moved to a `db:seed` step that fills master Kompetensi (24), KelompokJabatan (+ defaults), Jabatan, Standar, ASN (incl. edge cases from 004a), Sesi, Penugasan.
- **Snapshot integrity:** penugasan rows keep `standarSnapshotId`; Drizzle queries load the snapshot version explicitly.

## Definition of done

- [ ] `apps/api/src/infra/drizzle/*` — repository implementations for every port: Kompetensi, KelompokJabatan (+ KelompokKompetensi), Jabatan, Standar (+ StandarDiklat/Syarat/Kompetensi/Override), ASN (+ ASN_JabatanHistory), ImportBatch, Sesi, Penugasan, Penilaian (Kompetensi/Diklat/Syarat), Pengguna.
- [ ] `src/index.ts` wiring uses Drizzle repos; `src/infra/memory.ts` deleted — **no in-memory store remains**.
- [ ] `src/seed.ts` → `src/db/seed.ts` run via `db:seed` script against the DB.
- [ ] `db:push` + `db:seed` produce the same fixtures as 004a (used by integration tests + manual web testing).
- [ ] All 004b/004c acceptance tests re-run against the real DB via an integration test setup (ephemeral libsql file/temp DB).
- [ ] Web app (005/006) runs **unmodified** against the real API.
- [ ] `bun run check` + `bun run test` pass.

## Files

- `apps/api/src/infra/drizzle/*.ts` (one file per repo, or grouped)
- `apps/api/src/db/seed.ts`, `apps/api/src/index.ts` (wiring)
- delete `apps/api/src/infra/memory.ts`
- `apps/api/package.json` — add `db:seed`.
- `apps/api/src/**/*.test.ts` — integration tests against a temp DB.

## Acceptance tests

- Full smoke suite on the real DB: import TSV → build/activate standar → sesi → assign → penilaian save/submit (recompute matches `@hcdp/domain`, §5.12.3 numbers) → finalize → results gating — all pass, no in-memory path.
- Repo unit tests per repository (CRUD + relations) using an in-memory/temp libsql DB.
- No `infra/memory` references remain (grep check).
- Web flow (006a/006b/006c) works unmodified; `bun run check` passes.
