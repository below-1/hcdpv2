# 006b — Admin Screens

> **Status:** ⏳ Todo

## Initial state

- Penilai screen exists (006a); API for import/master-data/penugasan/penilaian exists (004b/004c).

## Goal

Implement the **admin** screens per UI-SPEC, enabling the full end-to-end flow: import → standar → sesi → assign → (penilai submits) → finalize.

## Shared conventions (resolved)

- **Import UI:** TSV/CSV via `ImportDropzone`; after upload the API parses and returns a **preview** (`ImportBatch` counts + per-row errors + auto-created jabatan list). Admin confirms → upsert runs. Unknown jabatan → banner links to `/jabatan/auto` review (decision #32g).
- **Standar form:** `copyFromActive` toggle; Manajerial/360 defaults come read-only from the Kelompok Jabatan (copied at creation, decision #31) with `nilaiStandard` sliders (1–5 decimal); override toggles enable per-jabatan editing. Diklat rows toggle `daftar` (multi-value chips) / `deskripsi`; Syarat rows are text inputs + `kepentingan`. Activation uses `ConfirmDialog` and deactivates other versions.
- **Sesi/assign:** assigning an ASN without an active standar shows the block reason + link to the jabatan (decision #32h); deleting/replacing penilai only while assignment is `belum`; re-import during a session keeps existing snapshots.
- **Finalisasi:** only when status is `menunggu_finalisasi`; per-ASN dimension subtotals; "predikat akhir menyusul" placeholder (aggregation formula TBD).
- **State patterns:** every screen has loading (skeleton), empty (`EmptyState` + CTA), and error states; pinia/composable state invalidation (re-fetch) after mutations.

## Definition of done

- [ ] **Dashboard (`/`)** — U2.1: `StatCard` grid (ASN count, active sesi, disubmit assignments, menunggu finalisasi) + latest-sesi `DataTable`.
- [ ] **ASN (`/asn`, `/asn/[id]`)** — U2.2/U2.3: table (NIP, nama, jabatan, pangkat/golongan, unit, kategoriNilaiSKP) with text search + jabatan filter; detail with Profil / Riwayat / Hasil tabs (Hasil = finalized results, see 006c).
- [ ] **Import flow** — U2.13: dropzone → preview (row errors, auto-created jabatan) → confirm → `ImportBatch` summary with `StatusBadge` + banner to `/jabatan/auto`.
- [ ] **Kelompok Jabatan (`/kelompok`)** — U2.4: CRUD + default Manajerial/360 set editor (competency picker + `nilaiStandard` per item; required before usable as default).
- [ ] **Jabatan (`/jabatan`, `/jabatan/[id]`, `/jabatan/auto`)** — U2.5: list with auto-create badge, detail with standar versions, auto-review list (confirm / change kelompok).
- [ ] **Standar (`/standar`, `/standar/new`, `/standar/[id]`)** — U2.6/U2.7: list, tabbed form (Profil, Bidang, Diklat, Syarat, Manajerial/360), save-draft / aktivasi (ConfirmDialog).
- [ ] **Sesi (`/sesi`, `/sesi/new`, `/sesi/[id]`)** — U2.8/U2.9: list, create, detail with Penugasan tab (assign ASN+penilai, block reasons, progress table, delete/replace) + Ringkasan tab; activate/deactivate; CTA finalisasi when `menunggu_finalisasi`.
- [ ] **Finalisasi (`/sesi/[id]/finalisasi`)** — U2.11: per-ASN block/subtotal summary, finalize action.
- [ ] Admin can run the full flow end-to-end against the seed/in-memory API.

## Files

> Stack (ticket 005): Vue 3 + Quasar 2. Screens use Quasar widgets — `QTable`/`QSearch` (lists), `QFilePicker` (import), `QTabs`/`QTabPanels` (forms), `QToggle`/`QCheckbox` (override), `QDialog` (ConfirmDialog), `QBadge`, `QSkeleton`, `QPageHeader` (or custom header).

- `src/pages/admin/DashboardPage.vue`, `AsnListPage.vue`, `AsnDetailPage.vue`, `ImportPage.vue`
- `src/pages/admin/KelompokPage.vue`, `JabatanListPage.vue`, `JabatanDetailPage.vue`, `JabatanAutoPage.vue`
- `src/pages/admin/StandarFormPage.vue`, `StandarListPage.vue`, `StandarDetailPage.vue`
- `src/pages/admin/SesiListPage.vue`, `SesiFormPage.vue`, `SesiDetailPage.vue`, `FinalisasiPage.vue`
- `src/components/admin/*` — `ImportDropzone.vue`, `ImportPreview.vue`, `DefaultKompetensiEditor.vue`, `StandarBlockForm.vue`, `AssignForm.vue`, `ResultSummary.vue`
- extend `src/api/client.ts` for all admin endpoints.

## Acceptance tests

- End-to-end (manual + API-driven UI test): import TSV → build & activate standar → create sesi → assign ASN+penilai → (penilai submits via 006a) → finalize → results visible.
- Block-without-standard renders the reason + link; cannot assign.
- Auto-created jabatan flows through `/jabatan/auto` and clears the badge after confirmation.
- Activasi warns + deactivates other versions (ConfirmDialog).
- Every screen has loading/empty/error states; `bun run check` + `bun run build` pass.
