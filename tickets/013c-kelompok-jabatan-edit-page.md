# 013c — Dedicated Kelompok Jabatan Edit Page

> **Status:** 📝 Todo

## Goal

Replace modal dialogs on `KelompokJabatanPage.vue` with a dedicated page (`/kelompok/:id/edit`) for editing Kelompok Jabatan details and default competency requirements on a full page.

## Proposed Scope

- **Web UI (`apps/web`)**:
  - Add route `/kelompok/:id/edit` -> `KelompokJabatanEditPage.vue` in `routes.ts`.
  - Create `KelompokJabatanEditPage.vue`:
    - Full-page form for Kelompok Jabatan name.
    - Full-page editor for default competencies and required values.
  - Update `KelompokJabatanPage.vue` edit actions to route to `/kelompok/:id/edit`.
- **Verification**:
  - Run `bun run check`, `bun run lint`, `bun run test`, `bun run build`.

## Definition of Done

- [ ] Route `/kelompok/:id/edit` registered and restricted to Admin.
- [ ] Dedicated `KelompokJabatanEditPage.vue` created.
- [ ] Modal dialogs replaced on `KelompokJabatanPage.vue`.
- [ ] `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0.
