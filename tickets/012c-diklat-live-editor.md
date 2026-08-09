# 012c — Diklat Live Itemized Editor with Per-Item Actions

> **Status:** ✅ Done
> **Parent:** [012b-admin-asn-edit-page.md](file:///home/jorda/hcdpv2/tickets/012b-admin-asn-edit-page.md)

## Goal

Enhance the "Riwayat Diklat Live" section on `AsnEditPage.vue` by replacing tag/chip inputs with structured item lists for each diklat category (`diklatTeknis`, `diklatManajerial`, `diklatFungsional`). Each section features a top "+ Tambah Diklat" button, inline row creation/editing, and per-item Edit and Delete action buttons.

## Implemented Scope

- **Web UI (`apps/web`)**:
  - Created [DiklatLiveCategoryEditor.vue](file:///home/jorda/hcdpv2/apps/web/src/components/asn/DiklatLiveCategoryEditor.vue):
    - Top right "+ Tambah Diklat" button.
    - Inline row creation for adding new diklat entries (Enter or checkmark icon to commit, Esc or close icon to cancel).
    - Itemized list rendering index chips, diklat title, and Edit/Delete action buttons per item.
    - Inline row editing for existing items.
    - Delete action per item removing entry from array.
  - Integrated [DiklatLiveCategoryEditor.vue](file:///home/jorda/hcdpv2/apps/web/src/components/asn/DiklatLiveCategoryEditor.vue) into [AsnEditPage.vue](file:///home/jorda/hcdpv2/apps/web/src/pages/AsnEditPage.vue) for `diklatTeknis`, `diklatManajerial`, and `diklatFungsional`.
- **Verification**:
  - `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0 clean.

## Definition of Done

- [x] 3 Diklat cards (Teknis, Manajerial, Fungsional) with top "+ Tambah Diklat" buttons.
- [x] Itemized list per category displaying item titles with Edit & Delete buttons.
- [x] Inline row creation (Enter/Checkmark commit).
- [x] Inline row editing for existing items.
- [x] Delete action per item.
- [x] `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0.
