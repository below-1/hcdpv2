# 014 — AG Grid CSV Export Module & Column Pinning Controls

> **Status:** ✅ Done

## Goal

Fix AG Grid CSV Export error #200 by registering `AllCommunityModule` / `CsvExportModule` in `ag-grid-community`, and add column pinning controls in `SesiRekapPage.vue` allowing users to select which columns to pin left.

## Implemented Scope

- **Web UI (`apps/web`)**:
  - [SesiRekapPage.vue](file:///home/jorda/hcdpv2/apps/web/src/pages/SesiRekapPage.vue):
    - Registered AG Grid modules (`ModuleRegistry.registerModules([AllCommunityModule])` from `ag-grid-community`) resolving export error #200.
    - Added `[📌 Pin Kolom Kiri]` dropdown selection menu allowing users to dynamically toggle pinning for identity columns (`No`, `NIP`, `Nama ASN`, `Jabatan`, `Status`).
    - Made `columnDefs` reactive to pinning state changes (`pinned: isPinned(key) ? 'left' : null`).
- **Verification**:
  - `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0 clean.

## Definition of Done

- [x] AG Grid CSV Export works cleanly without error #200.
- [x] Users can dynamically choose which columns to pin left on `SesiRekapPage.vue`.
- [x] `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0.
