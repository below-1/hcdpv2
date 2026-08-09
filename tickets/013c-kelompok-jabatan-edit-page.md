# 013c — Dedicated Kelompok Jabatan Edit Page

> **Status:** ✅ Done

## Goal

Replace modal dialogs on `KelompokJabatanPage.vue` with a dedicated page (`/kelompok/:id/edit`) for editing Kelompok Jabatan details and default competency requirements on a full page.

## Implemented Scope

- **Web UI (`apps/web`)**:
  - Registered route `/kelompok/:id/edit` -> [KelompokJabatanEditPage.vue](file:///home/jorda/hcdpv2/apps/web/src/pages/KelompokJabatanEditPage.vue) in [routes.ts](file:///home/jorda/hcdpv2/apps/web/src/router/routes.ts).
  - Created [KelompokJabatanEditPage.vue](file:///home/jorda/hcdpv2/apps/web/src/pages/KelompokJabatanEditPage.vue):
    - Full-page form for editing Kelompok Jabatan name and configuring default competencies (manajerial & 360°).
  - Updated [KelompokJabatanPage.vue](file:///home/jorda/hcdpv2/apps/web/src/pages/KelompokJabatanPage.vue) edit action buttons to navigate directly to `/kelompok/:id/edit`, removing popup dialogs.
- **Verification**:
  - `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0 clean.

## Definition of Done

- [x] Route `/kelompok/:id/edit` registered and restricted to Admin.
- [x] Dedicated `KelompokJabatanEditPage.vue` created.
- [x] Modal dialogs replaced on `KelompokJabatanPage.vue`.
- [x] `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0.
