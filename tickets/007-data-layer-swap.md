# 007 — Data Layer Swap (Drizzle Schema + libsql)

## Initial state

- The API skeleton (ticket 004) serves data from in-memory stores.
- Web features (ticket 006) are done and run on top of the skeleton.
- The DB schema is still a placeholder `task` (not yet moved/built).

## Goal

Replace the in-memory stores with a real data layer: full Drizzle schema rebuild per SPEC §5, libsql connection, migrations, and wire all routes to the DB. The skeleton is not discarded — only the storage is swapped.

## Definition of done

- `apps/api/src/db/schema.ts` defines all SPEC §5 tables:
  - KelompokJabatan, KelompokKompetensi, Jabatan, Standar, StandarDiklat, StandarSyarat,
  - Kompetensi, StandarKompetensi, StandarKompetensiOverride,
  - ASN, ASN_JabatanHistory, ImportBatch, Sesi, Penugasan,
  - PenilaianKompetensi, PenilaianDiklat, PenilaianSyarat, Pengguna.
- Placeholder `task` table removed.
- In-memory repositories replaced with Drizzle implementations (real queries) — **no in-memory store remains**.
- `drizzle.config.ts` in `apps/api` (schema → libsql, `DATABASE_URL`).
- `db:generate` produces migrations; `db:push` succeeds against `DATABASE_URL`.
- Ticket 004 smoke test still passes against the real DB.
- Web app (ticket 006) runs unchanged against the real API.
- `bun run check` (tsc) passes.
