# 007b — Repository Implementations + Wiring

> **Status:** ✅ Done

## Implementation notes

- All 10 repos implemented in `apps/api/src/infra/drizzle/repos.ts` against the Drizzle schema;
  `createDrizzleRepositories(db)` factory. `src/infra/memory.ts` and `src/seed.ts` deleted —
  grep confirms no in-memory path remains.
- `createApp()` is now async: default builds an ephemeral libsql DB, migrates, seeds, wires Drizzle
  repos. `main()` uses `DATABASE_URL` file DB with `seed: false`.
- Seed moved to `src/db/seed.ts` (`seedDatabase(db)`, deterministic IDs, ~23k penilaian rows
  chunked inserts); `db:seed` runs `src/db/seed-run.ts` (wipe + reseed, idempotent).
- **Test DB gotcha:** libsql `:memory:` DBs are per-connection — pool splits tables across
  connections. Tests use unique temp-file DBs (`src/db/test-db.ts`).
- Schema got unique indexes for upsert targets (kelompokKompetensi, standar children,
  penilaian rows) — migration `0001_*.sql`.
- Service bug fixed: `importAsn` wrote `ASN_JabatanHistory` before the `ImportBatch` row existed
  (FK violation on real DB) — histories buffered and flushed after batch create.
- All 68 api tests (incl. e2e, master, penilaian-route, dashboard, agregasi, rekap,
  potensiBatch, importAsn) re-run against the real DB via temp-file libsql. `bun run check` +
  `lint` + `test` green.

## Initial state

- Drizzle schema + migration exist (007a); services still run on in-memory stores (004a–004c).
- Ports and services grew past 004a–004c: services `dashboard`, `matching`, `importAsn`,
  `potensiBatch`, `agregasi`, `rekap`, `standar-utils`; auth (`dev-role`, `rbac`) present.

## Goal

Replace the in-memory repositories with **real Drizzle implementations** and wire all routes to the
DB. The skeleton and services are not discarded — only storage is swapped (decision: evolve, don't
rewrite). Spec: `knowledges/SPEC.md` §4.

## Shared conventions (resolved)

- **No in-memory store remains:** delete `src/infra/memory.ts`; every port from `boundary/ports.ts`
  has a Drizzle implementation.
- **Services unchanged:** import/matching/jabatan/kelompok/standar/sesi/penugasan/penilaian logic
  stays as-is; only the port adapters change. `dashboard`, `agregasi`, `potensiBatch`, `rekap`
  must run against the real DB with no memory path.
- **Ports to implement (current shape):** Kompetensi (incl. `listByKategori`), KelompokJabatan,
  Jabatan, Standar (incl. `nextVersi`, `activate`, full-`Standar` create with nested
  bidangs/diklats/syarats/overrides), ASN (incl. `upsert`, `getByNip`, `listJabatanHistory`),
  ImportBatch, Sesi, Penugasan (incl. `listByPenilai`/`listByAsn` — used by RBAC penilai scoping),
  Penilaian (Kompetensi/Diklat/Syarat/Potensi incl. `getPotensi`/`upsertPotensi`), Pengguna.
- **Seeds:** move `src/seed.ts` → `src/db/seed.ts` and run via `db:seed` script; seeds write real
  Drizzle rows (master Kompetensi, KelompokJabatan + defaults, Jabatan, Standar, ASN incl. edge
  cases, Sesi, Penugasan, Pengguna) and return the fixture arrays for reuse by tests.
- **Snapshot integrity:** penugasan rows keep `standarSnapshotId`; Drizzle queries load the snapshot
  version explicitly.
- **Tests:** swap **all** test files (currently `index.test.ts`, `e2e.test.ts`, `master.test.ts`,
  `penilaian-route.test.ts`) to ephemeral libsql (`:memory:` / temp file) via the same app-wiring
  helper. No in-memory path survives.

## Definition of done

- [ ] `apps/api/src/infra/drizzle/*` — repository implementations for every port (one file per repo,
      or grouped).
- [ ] `src/index.ts` wiring uses Drizzle repos; `src/infra/memory.ts` deleted — **no in-memory store
      remains**.
- [ ] `src/seed.ts` moved to `src/db/seed.ts`, run via `db:seed` script against the DB.
- [ ] `db:migrate` + `db:seed` produce the same fixtures as 004a (used by tests + manual web testing).
- [ ] All 004b/004c acceptance tests plus dashboard/agregasi/potensiBatch/rekap paths re-run against
      the real DB via ephemeral libsql (temp file / `:memory:`).
- [ ] Web app (005/006) runs **unmodified** against the real API.
- [ ] `bun run check` + `bun run test` pass.

## Files

- `apps/api/src/infra/drizzle/*.ts` (one file per repo, or grouped)
- `apps/api/src/db/seed.ts`, `apps/api/src/index.ts` (wiring)
- delete `apps/api/src/infra/memory.ts` and old `apps/api/src/seed.ts`
- `apps/api/package.json` — add `db:seed`.
- `apps/api/src/**/*.test.ts` — integration tests against an ephemeral libsql DB (swap
  `index.test.ts`, `e2e.test.ts`, `master.test.ts`, `penilaian-route.test.ts`).

## Acceptance tests

- Full smoke suite on the real DB: import TSV → build/activate standar → sesi → assign → penilaian
  save/submit (recompute matches `@hcdp/domain`, §4.12.3 numbers) → potensi → agregasi → finalize →
  results gating — all pass, no in-memory path.
- Repo unit tests per repository (CRUD + relations) using an in-memory/temp libsql DB.
- No `infra/memory` references remain (grep check).
- Web flow (006a/006b/006c) works unmodified; `bun run check` passes.
