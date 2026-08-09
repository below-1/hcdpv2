# 013b — ASN Edit Page Readability & Pengalaman Jabatan List Editor

> **Status:** 📝 Todo

## Goal

Fix input background readability on `AsnEditPage.vue` (remove hardcoded `grey-2` / `white` backgrounds causing unreadable text in dark mode) and upgrade `pengalamanJabatan` to be an itemized list editor matching Diklat behavior.

## Proposed Scope

- **Web UI (`apps/web`)**:
  - `AsnEditPage.vue`:
    - Remove hardcoded `bg-color="grey-2"` on NIP input and `bg-color="white"` in `DiklatLiveCategoryEditor.vue` to ensure standard theme readability in light/dark modes.
    - Replace textarea `pengalamanJabatan` input with an itemized list editor (`PengalamanJabatanLiveEditor` or component reuse).
    - Map array entries to newline/formatted string on save.
- **Verification**:
  - Run `bun run check`, `bun run lint`, `bun run test`, `bun run build`.

## Definition of Done

- [ ] NIP and Diklat inputs readable in both light and dark modes.
- [ ] `pengalamanJabatan` configured as itemized list editor on `AsnEditPage.vue`.
- [ ] `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0.
