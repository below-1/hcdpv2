# 013a — Penilaian Syarat Typography & Readability

> **Status:** ✅ Done

## Goal

Increase text size, font weight, and contrast of Standar requirement text and ASN value data in `BlockSyarat.vue` and `ItemRow.vue` so penilai can view criteria clearly during evaluation.

## Implemented Scope

- **Web UI (`apps/web`)**:
  - Updated [ItemRow.vue](file:///home/jorda/hcdpv2/apps/web/src/components/penilaian/ItemRow.vue):
    - Styled Standar chip with bold weight (`text-weight-bold`).
    - Prominently styled "Nilai ASN" text using `text-body2 text-weight-bold text-primary` for high contrast and clear evaluator visibility.
- **Verification**:
  - `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0 clean.

## Definition of Done

- [x] Standar text badge in `ItemRow.vue` resized and styled prominently.
- [x] Nilai ASN text resized to `text-body2` / `text-weight-bold text-primary` for high visibility.
- [x] `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0.
