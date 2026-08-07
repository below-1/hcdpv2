# 006b-1 — Admin Foundation: Dashboard, Import & ASN

> **Status:** ⏳ Todo
> Umbrella: [006b](006b-admin-screens.md). Shared conventions there are canonical.

## Initial state

- 006a done; API import/master-data endpoints exist (004b/004c). `client.ts` has read endpoints only.
- Mock **`GET /api/dashboard`** (004d) provides U2.1 stats.

## Goal

Dashboard (U2.1), ASN list/detail (U2.2/U2.3) and the Import flow (U2.13) — the foundation everything else builds on.

## Shared conventions

- **Dashboard stats:** consumed from **`GET /api/dashboard` (004d)** via `client.ts` — provisional counts over in-memory stores, `dashboardResponseSchema`-validated. Real aggregation swaps inside 004d after 007; zero web rework. Latest-sesi table comes from the same payload (`sesiTerbaru`).
- **Import UI (U2.13):** at **`/asn/import`** (page, linked from the "Impor ASN" CTA on `/asn`). State machine: idle → memilih file → parsing → **error file** (bad format/columns) → preview → selesai. `ImportDropzone` → API preview (`ImportBatch` counts + per-row errors + auto-created jabatan list) → admin confirms → upsert runs → `ImportBatch` summary with `StatusBadge`; unknown jabatan → banner links to `/jabatan/auto` (decision #32g, target added in 006b-2). Whether preview is a separate dry-run call or a re-submission is resolved against the existing `POST /api/asn/import` response (004b).
- **ASN detail ownership (Q7):** Profil + Riwayat tabs now; Hasil tab is a stub ("menyusul di 006c") filled by 006c.
- State patterns: loading skeleton, `EmptyState` + CTA, error with retry; re-fetch after mutations.

## Definition of done

- [ ] **Dashboard (`/`)** — U2.1: `StatCard` grid (ASN count, active sesi, disubmit assignments, menunggu finalisasi) + latest-sesi `DataTable` with `StatusBadge` + progress — both from `GET /api/dashboard` (004d).
- [ ] **ASN list (`/asn`)** — U2.2: table (NIP, nama, jabatan, pangkat/golongan, unit, kategoriNilaiSKP) with text search + jabatan filter; "Impor ASN" CTA → `/asn/import`.
- [ ] **ASN detail (`/asn/[id]`)** — U2.3: Profil + Riwayat tabs; Hasil tab = stub; **404 → not-found state** for unknown ASN.
- [ ] **Import flow** — U2.13 at `/asn/import`: dropzone → preview (row errors, auto-created jabatan) → confirm → `ImportBatch` summary + banner to `/jabatan/auto`; full state machine incl. **error file**.
- [ ] `client.ts`: `GET /api/dashboard` (004d), `POST /api/asn/import`, ASN detail, jabatan list (filter source).

## Files

- `src/pages/admin/DashboardPage.vue`, `AsnListPage.vue`, `AsnDetailPage.vue`, `ImportPage.vue`
- `src/components/admin/ImportDropzone.vue`, `ImportPreview.vue`
- `src/api/client.ts` — dashboard (004d) + import + ASN endpoints

## Acceptance tests

- Import TSV happy path → preview counts → confirm → summary renders; unknown-jabatan banner appears and links to `/jabatan/auto` (assert link presence here; badge-clear chain verified in 006b-2).
- ASN list search + jabatan filter work; detail renders Profil/Riwayat; Hasil tab shows stub; unknown ASN → not-found.
- Import: bad file → error-file state; TSV happy path → preview → confirm → summary; unknown-jabatan banner links to `/jabatan/auto`.
- Dashboard renders StatCards + latest-sesi table from `GET /api/dashboard` (004d); loading/empty/error states.
- `bun run check` + `bun run build` pass.
