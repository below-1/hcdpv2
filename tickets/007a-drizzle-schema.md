# 007a — Drizzle Schema + Migration

> **Status:** ✅ Done

## Implementation notes

- All 19 SPEC §4 tables defined in `apps/api/src/db/schema.ts` + relations; enums as `text`
  `$type`; objects/arrays as JSON text (`bobotDimensi`, `asnSnapshot`, potensi `items`, diklat
  arrays, optional `deskripsi`); `skor` mixed type (number | LevelBidang) as JSON text.
- **Drift gate:** `drizzle-kit check` does **not** detect schema↔migration drift (only journal
  consistency). `db:check` instead regenerates into a temp dir (`.drizzle-check`) via
  `drizzle.check.config.ts` and diffs against committed `drizzle/` — fails on drift. Wired into
  root `bun run check`. `db:migrate` = `db:check && drizzle-kit migrate` (generate-before-migrate
  enforced). No `db:push`.
- Deps: drizzle-orm 0.45, drizzle-kit 0.31, @libsql/client 0.17. Migration `0000_*.sql` committed.

## Initial state

- API serves in-memory data (004a–004c); web features done (006).
- The placeholder `task` schema from the old SvelteKit app is already gone (ticket 001).
- Domain types evolved since 004a/004b/004c: `Sesi.bobotDimensi`, `Penugasan.asnSnapshot`,
  `PenilaianPotensi`, optional `deskripsi` on penilaian rows, plus new enums.

## Goal

Build the real data layer **without swapping it in yet**: define the full Drizzle schema per
`knowledges/SPEC.md` §4, add the libsql connection, and generate a working migration. The app keeps
running in-memory; 007b swaps the repositories.

## Shared conventions (resolved)

- **DB:** SQLite via libsql, `DATABASE_URL` from env (default `file:local.db`).
- **Migration flow:** migrations only — **no `db:push`**. Schema change → `db:generate` → committed
  SQL migration → `db:migrate` applies. `db:migrate` refuses when `db:check` (`drizzle-kit check`)
  reports un-generated schema drift. `db:check` wired into root `bun run check` as the drift gate.
  Migration files never hand-edited; regenerate instead.
- **Enums:** stored as SQLite `text` with `$type` / `enum` in Drizzle; validation stays in
  `@hcdp/contract` + `@hcdp/domain`. Enums in play: `KategoriKompetensi`, `LevelBidang`,
  `JenisDiklat`, `ModeKonten`, `TingkatKepentingan`, `ItemSyarat`, `KategoriDefault`,
  `KategoriNilaiSKP`, `StatusImportBatch`, `StatusSesi`, `StatusPenugasan`, `RolePengguna`,
  `KategoriPotensi`, `PotensiItemKey`, `LabelKompetensi`, `SkalaDiklat`, `SkalaSyarat`.
- **JSON text columns:** objects/arrays stored as JSON text — `Sesi.bobotDimensi`, `Penugasan.asnSnapshot`,
  `PenilaianPotensi.items`, diklat arrays on ASN, optional `deskripsi` on penilaian rows.
- **Snapshot standar:** `Penugasan.standarSnapshotId` FK → `Standar`; the referenced version is
  never mutated after activation (standar edits create new versions — see 004b).

## Definition of done

- [ ] `apps/api/src/db/schema.ts` defines all SPEC §4 tables (19 total):
  - [ ] KelompokJabatan, KelompokKompetensi, Jabatan, Standar, StandarDiklat, StandarSyarat,
  - [ ] Kompetensi, StandarKompetensi, StandarKompetensiOverride,
  - [ ] ASN, ASN_JabatanHistory, ImportBatch, Sesi, Penugasan,
  - [ ] PenilaianKompetensi, PenilaianDiklat, PenilaianSyarat, PenilaianPotensi, Pengguna.
- [ ] Fields follow SPEC §4 (including `skor`/`label`/`nilaiKonversi`/`skalaNilai`, `alasan`,
  `kategoriNilaiSKP`, diklat arrays as JSON text, `autoCreated` on Jabatan, `standarSnapshotId`,
  `bobotDimensi`, `asnSnapshot`, `PenilaianPotensi.items` as JSON text, statuses per §4.8–4.10).
- [ ] `apps/api/drizzle.config.ts` — schema → libsql, reads `DATABASE_URL`.
- [ ] `apps/api` deps: `drizzle-orm`, `drizzle-kit` (dev, ≥0.30.30 for `check`), `@libsql/client`;
      scripts `db:generate`, `db:check`, `db:migrate`, `db:studio`.
- [ ] Root scripts (`db:generate` etc.) delegate via `bun run --filter './apps/api' …`; root
      `db:check` wired as last step of root `bun run check` (drift gate). **No `db:push` anywhere.**
- [ ] `db:generate` produces a migration; `db:migrate` succeeds against `DATABASE_URL`; `db:check`
      passes; `db:migrate` refuses when schema drifts from generated migrations.
- [ ] **No storage swap yet** — services still use in-memory ports; Drizzle is exercised directly by
  tests only.

## Files

- `apps/api/src/db/schema.ts`, `apps/api/src/db/client.ts`, `apps/api/src/db/index.ts`
- `apps/api/drizzle.config.ts`
- `apps/api/drizzle/*` (generated migration)
- `apps/api/package.json` (deps + db scripts), `apps/api/.env.example` note (`DATABASE_URL` already
  at root)
- `apps/api/src/db/schema.test.ts` — insert/read round-trips.

## Acceptance tests

- `bun run db:generate` clean; `bun run db:migrate` + `db:check` succeed; schema introspection lists
  all 19 tables
  and no `task` table.
- `schema.test.ts` inserts and reads at least one row per table (relations incl.
  `ASN_JabatanHistory`, Penilaian rows incl. `PenilaianPotensi`) via Drizzle.
- Existing `bun run check` + `bun run test` (in-memory app) still pass.
