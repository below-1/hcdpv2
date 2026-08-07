# 004b — Import & Master Data (ASN, Jabatan, Kelompok Jabatan, Standar)

> **Status:** ✅ Done (implemented in `9d0d734`)

## Initial state

- API skeleton (004a) exists: Hono app, ports, in-memory stores, seeds.
- No import or master-data endpoints yet.

## Goal

Implement the **import ASN** service and the **master-data** endpoints (kelompok jabatan, jabatan, standar, kompetensi) against the in-memory stores. Services are real and storage-agnostic; 007b swaps only storage.

## Shared conventions (resolved)

- **Import file format (TSV/CSV)** — resolves SPEC §5.8/§9 TBD:
  - Header row required. Fixed column order: `nip, nama, pangkat, golonganRuang, jabatan, jenisJabatan, pendidikanTerakhir, bidangKeilmuan, unitOrganisasi, diklatTeknis, diklatManajerial, diklatFungsional, pengalamanJabatan, kategoriNilaiSKP, predikatKinerja`.
  - Delimiter auto-detected by scanning the header (tab vs comma).
  - Multi-value diklat cells split on `;` (empty cell → empty array).
  - Empty or duplicate NIP within file → row `gagal` (never a partial upsert).
  - `kategoriNilaiSKP` / `predikatKinerja` / `pendidikanTerakhir` normalized (trim + case); unknown value → `something wrong` on the relevant penilaian item, **not** an import error.
  - **Unknown jabatan → auto-create a `Jabatan` flagged `autoCreated`** (decision #32g) — not a row error; surfaced for admin review via `GET /api/jabatan/auto`.
- **Matching:** normalization (trim, lowercase, collapse whitespace) + exact match; no fuzzy matching.
- **Standar create:** `POST /api/standar` accepts `copyFromActive: true` (default) — copies the active standar as the starting point; Manajerial/360 defaults are copied from the Kelompok Jabatan at version creation (decision #31) when no active version exists.

## Definition of done

- [x] `src/services/importAsn.ts` — parse TSV/CSV, per-row validation, upsert per NIP, jabatan history write on change, auto-create jabatan, produce `ImportBatch` (`berhasil`/`sebagian`/`gagal` with `jumlahBaris`, `jumlahAsnBaru`/`diupdate`/`gagal`).
- [x] `src/services/matching.ts` — normalization + exact match + auto-create.
- [x] `src/services/jabatan.ts`, `kelompok.ts`, `standar.ts` — CRUD per the 003 endpoint inventory.
- [x] Routes (all request/response validated by `@hcdp/contract`):
  - [x] `GET|POST /api/asn`, `GET /api/asn/:id`, `POST /api/asn/import` (multipart).
  - [x] `GET|POST /api/jabatan`, `GET /api/jabatan/auto`, `GET|PATCH /api/jabatan/:id`.
  - [x] `GET|POST /api/kelompok-jabatan`, `GET|PATCH|DELETE /api/kelompok-jabatan/:id`, `PUT /api/kelompok-jabatan/:id/kompetensi-default`.
  - [x] `GET|POST /api/standar`, `GET|PATCH /api/standar/:id`, `POST /api/standar/:id/aktivasi`.
  - [x] `GET /api/kompetensi`.
- [x] Import response is the `ImportBatch` summary; unknown-jabatan auto-creations are included so the UI can link to review.
- [x] Standar activation sets exactly one `aktif` per jabatan (deactivates others).
- [x] Diklat & Syarat standard content stored per §5.3.1/5.3.2 (mode `daftar`|`deskripsi`, `kepentingan`, `nilai`).

## Files

- `src/services/importAsn.ts`, `src/services/matching.ts`
- `src/services/jabatan.ts`, `src/services/kelompok.ts`, `src/services/standar.ts`
- `src/routes/asn.ts`, `src/routes/jabatan.ts`, `src/routes/kelompok-jabatan.ts`, `src/routes/standar.ts`, `src/routes/kompetensi.ts`
- `src/services/*.test.ts` — service tests.

## Acceptance tests

- Import happy path: a representative TSV with 5 rows → counts `baru=3, diupdate=1, gagal=1` (one duplicate-NIP row); `ImportBatch.status='sebagian'`.
- Re-import same NIP with changed jabatan → ASN updated + a new `ASN_JabatanHistory` row.
- Unknown jabatan → `Jabatan` created with `autoCreated=true`, listed under `GET /api/jabatan/auto`; confirming via `PATCH /api/jabatan/:id` clears the flag.
- Aktivasi flips: activating version 2 of a jabatan sets version 1 inactive.
- Standar created with `copyFromActive` mirrors the active version; created without one copies Manajerial/360 defaults from Kelompok Jabatan.
- Contract validation rejects bad payloads (e.g. `POST /api/kelompok-jabatan` without `nama` → 400 `VALIDATION`).
- `bun run check` + `bun run test` pass.
