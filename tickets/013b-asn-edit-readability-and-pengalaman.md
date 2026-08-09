# 013b — ASN Edit Page Readability & Pengalaman Jabatan List Editor

> **Status:** ✅ Done

## Goal

Fix input background readability on `AsnEditPage.vue` (remove hardcoded `grey-2` / `white` backgrounds causing unreadable text in dark mode) and upgrade `pengalamanJabatan` to be an itemized list editor matching Diklat behavior.

## Implemented Scope

- **Web UI (`apps/web`)**:
  - [AsnEditPage.vue](file:///home/jorda/hcdpv2/apps/web/src/pages/AsnEditPage.vue):
    - Removed hardcoded `bg-color="grey-2"` on NIP input to support dark/light theme tokens cleanly.
    - Upgraded `pengalamanJabatan` to an itemized list editor using `DiklatLiveCategoryEditor.vue` (`buttonLabel="Tambah Pengalaman"`, `chipColor="amber-9"`).
    - Mapped array list to newline-separated string on save to maintain schema compatibility.
  - [DiklatLiveCategoryEditor.vue](file:///home/jorda/hcdpv2/apps/web/src/components/asn/DiklatLiveCategoryEditor.vue):
    - Removed hardcoded `bg-white` and `bg-blue-1` classes, replacing with Quasar `$q.dark.isActive` theme bindings for full dark mode contrast readability.
- **Verification**:
  - `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0 clean.

## Definition of Done

- [x] NIP and Diklat inputs readable in both light and dark modes.
- [x] `pengalamanJabatan` configured as itemized list editor on `AsnEditPage.vue`.
- [x] `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0.
