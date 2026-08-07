# 007a — Drizzle Schema + Migration

> **Status:** ⏳ Todo

## Initial state

- API serves in-memory data (004a–004c); web features done (006).
- The placeholder `task` schema from the old SvelteKit app is already gone (ticket 001).

## Goal

Build the real data layer **without swapping it in yet**: define the full Drizzle schema per SPEC §4, add the libsql connection, and generate a working migration. The app keeps running in-memory; 007b swaps the repositories.

## Shared conventions (resolved)

- **DB:** SQLite via libsql, `DATABASE_URL` from env (default `file:local.db`).
- **Migration flow:** `db:generate` → committed SQL migration; `db:push` against `DATABASE_URL` for local dev.
- **Enums:** stored as SQLite `text` with `$type` / `enum` in Drizzle; validation stays in `@hcdp/contract` + `@hcdp/domain`.
- **Snapshot standar:** `Penugasan.standarSnapshotId` FK → `Standar`; the referenced version is never mutated after activation (standar edits create new versions — see 004b).

## Definition of done

- [ ] `apps/api/src/db/schema.ts` defines all SPEC §4 tables:
  - [ ] KelompokJabatan, KelompokKompetensi, Jabatan, Standar, StandarDiklat, StandarSyarat,
  - [ ] Kompetensi, StandarKompetensi, StandarKompetensiOverride,
  - [ ] ASN, ASN_JabatanHistory, ImportBatch, Sesi, Penugasan,
  - [ ] PenilaianKompetensi, PenilaianDiklat, PenilaianSyarat, Pengguna.
- [ ] Fields follow §4 (including `skor`/`label`/`nilaiKonversi`/`skalaNilai`, `alasan`, `kategoriNilaiSKP`, diklat arrays as JSON text, `autoCreated` on Jabatan, `standarSnapshotId`, statuses per §4.8–4.10).
- [ ] `apps/api/drizzle.config.ts` — schema → libsql, reads `DATABASE_URL`.
- [ ] `apps/api` deps: `drizzle-orm`, `drizzle-kit` (dev), `@libsql/client`; scripts `db:generate`, `db:push`, `db:migrate`, `db:studio`.
- [ ] Root scripts (`db:generate` etc.) delegate via `bun run --filter './apps/api' …` (already wired in ticket 001).
- [ ] `db:generate` produces a migration; `db:push` succeeds against `DATABASE_URL`.
- [ ] **No storage swap yet** — services still use in-memory ports; Drizzle is exercised directly by tests only.

## Files

- `apps/api/src/db/schema.ts`, `apps/api/src/db/client.ts`, `apps/api/src/db/index.ts`
- `apps/api/drizzle.config.ts`
- `apps/api/drizzle/*` (generated migration)
- `apps/api/package.json` (deps + db scripts), `apps/api/.env.example` note (`DATABASE_URL` already at root)
- `apps/api/src/db/schema.test.ts` — insert/read round-trips.

## Acceptance tests

- `bun run db:generate` clean; `bun run db:push` succeeds; schema introspection lists all 17 tables and no `task` table.
- `schema.test.ts` inserts and reads at least one row per table (relations incl. `ASN_JabatanHistory`, Penilaian rows) via Drizzle.
- Existing `bun run check` + `bun run test` (in-memory app) still pass.
