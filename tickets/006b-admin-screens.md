# 006b — Admin Screens (umbrella — split into 006b-1 … 006b-5)

> **Status:** ⏳ Split — tracked as subtickets below; implement serially (dependency chain).

## Initial state

- Penilai screen exists (006a); API for import/master-data/penugasan/penilaian exists (004b/004c).

## Goal

Implement the **admin** screens per UI-SPEC, enabling the full end-to-end flow: import → standar → sesi → assign → (penilai submits) → finalize.

## Split (resolved)

Serial chunks, each a reviewable PR; E2E fragmented per chunk, full chain scripted once in 006b-5.

| Ticket | Scope | Depends on |
|---|---|---|
| [**006b-1**](006b-1-admin-foundation.md) | Dashboard (stats via 004d) + Import flow + ASN list/detail (Hasil tab = stub) | 006a, 004d |
| [**004d**](004d-dashboard-stats.md) | API: `GET /api/dashboard` — provisional stats over in-memory stores (real aggregation swaps in after 007) | 004c |
| [**004e**](004e-pengguna-list.md) | API: `GET /api/pengguna?role=` — penilai picker source for `AssignForm` | 004c |
| [**006b-2**](006b-2-master-data.md) | Kelompok Jabatan CRUD + default set · Jabatan list/detail + `/jabatan/auto` | 006b-1 (badge link) |
| [**006b-3a**](006b-3a-standar-list-detail.md) | Standar list + read-only detail | 006b-2 |
| [**006b-3b**](006b-3b-standar-form.md) | Standar form (`/standar/new`, single-purpose) | 006b-2 |
| [**006b-4**](006b-4-sesi-finalisasi.md) | Sesi list/create/detail + Penugasan tab + Finalisasi | 006b-3b, 004e |
| [**006b-5**](006b-5-e2e-integration.md) | Full-chain E2E script (ends at finalize; results verified in 006c) | all above |

## Shared conventions (resolved) — canonical

- **Import UI:** TSV/CSV via `ImportDropzone`; after upload the API parses and returns a **preview** (`ImportBatch` counts + per-row errors + auto-created jabatan list). Admin confirms → upsert runs. Unknown jabatan → banner links to `/jabatan/auto` review (decision #32g).
- **Standar form:** `copyFromActive` toggle; Manajerial/360 defaults come read-only from the Kelompok Jabatan (copied at creation, decision #31) with `nilaiStandard` sliders (1–5 decimal); override toggles enable per-jabatan editing. Diklat rows toggle `daftar` (multi-value chips) / `deskripsi`; Syarat rows are text inputs + `kepentingan`. Activation uses `ConfirmDialog` and deactivates other versions.
- **Sesi/assign:** assigning an ASN without an active standar shows the block reason + link to the jabatan (decision #32h); deleting/replacing penilai only while assignment is `belum`; re-import during a session keeps existing snapshots. **Penilai picker** in `AssignForm` (006b-4) is populated from `GET /api/pengguna?role=penilai` (**004e**).
- **Standar activation & edit:** aktivasi (`ConfirmDialog`, deactivates other versions) is available from the Standar form (006b-3b) **and** from `StandarDetailPage` (006b-3a) for draft versions; draft versions are editable via `/standar/[id]/edit` (006b-3b).
- **Finalisasi:** only when status is `menunggu_finalisasi`; per-ASN **dimension subtotals are real**; "predikat akhir menyusul" placeholder (aggregation formula TBD).
- **Dashboard stats:** consumed from **`GET /api/dashboard` (004d)** — provisional counts over the in-memory stores with a stable `dashboardResponseSchema`. Real aggregation replaces the 004d handler after 007; the web side needs zero rework.
- **`/asn/[id]` ownership:** 006b builds `AsnDetailPage` with Profil + Riwayat tabs; the Hasil tab renders a stub ("menyusul di 006c"). 006c fills it in.
- **State patterns:** every screen has loading (skeleton), empty (`EmptyState` + CTA), and error states; detail screens distinguish **404 → distinct not-found state** (U2.3/U2.5); pinia/composable state invalidation (re-fetch) after mutations.
- **Shared components:** first ticket that needs one builds it; later chunks import. `ResultSummary` lives in 006b-4 and is reused by 006c (006c depends on 006b-4).

## Files

> Moved into subtickets. Stack (ticket 005): Vue 3 + Quasar 2. Screens use Quasar widgets — `QTable`/`QSearch` (lists), `QFilePicker` (import), `QTabs`/`QTabPanels` (forms), `QToggle`/`QCheckbox` (override), `QDialog` (ConfirmDialog), `QBadge`, `QSkeleton`, `QPageHeader` (or custom header).

- 006b-1: `DashboardPage.vue`, `AsnListPage.vue`, `AsnDetailPage.vue`, `ImportPage.vue` + `ImportDropzone.vue`, `ImportPreview.vue`
- 006b-2: `KelompokPage.vue`, `JabatanListPage.vue`, `JabatanDetailPage.vue`, `JabatanAutoPage.vue` + `DefaultKompetensiEditor.vue`
- 006b-3a: `StandarListPage.vue`, `StandarDetailPage.vue`
- 006b-3b: `StandarFormPage.vue` + `StandarBlockForm.vue`
- 006b-4: `SesiListPage.vue`, `SesiFormPage.vue`, `SesiDetailPage.vue`, `FinalisasiPage.vue` + `AssignForm.vue`, `ResultSummary.vue`
- each: extend `src/api/client.ts` for the endpoints that chunk needs.

## Acceptance tests

Fragmented per chunk; full chain scripted in **006b-5**. `bun run check` + `bun run build` must pass per ticket.
