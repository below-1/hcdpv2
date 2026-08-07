# 007 — Data Layer Swap (Schema Drizzle + libsql)

## Initial state

- API skeleton (ticket 004) melayani data dari in-memory stores.
- Web features (ticket 006) selesai dan berjalan di atas skeleton.
- Schema DB masih placeholder `task` (belum dipindah/dibangun).

## Goal

Ganti in-memory stores dengan data layer sungguhan: rebuild penuh schema Drizzle sesuai SPEC §5, koneksi libsql, migrasi, dan wire seluruh route ke DB. Skeleton tidak dibuang — hanya storage yang ditukar.

## Definition of done

- `apps/api/src/db/schema.ts` mendefinisikan seluruh tabel SPEC §5:
  - KelompokJabatan, KelompokKompetensi, Jabatan, Standar, StandarDiklat, StandarSyarat,
  - Kompetensi, StandarKompetensi, StandarKompetensiOverride,
  - ASN, ASN_JabatanHistory, ImportBatch, Sesi, Penugasan,
  - PenilaianKompetensi, PenilaianDiklat, PenilaianSyarat, Pengguna.
- Tabel placeholder `task` dihapus.
- Repository in-memory diganti implementasi Drizzle (query nyata) — **tidak ada in-memory store tersisa**.
- `drizzle.config.ts` di `apps/api` (schema → libsql, `DATABASE_URL`).
- `db:generate` menghasilkan migrasi; `db:push` sukses terhadap `DATABASE_URL`.
- Smoke test ticket 004 tetap lolos terhadap DB nyata.
- Web app (ticket 006) berjalan tanpa perubahan terhadap API sungguhan.
- `bun run check` (tsc) lolos.
