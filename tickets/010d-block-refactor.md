# 010d — Refactor the Five `Block*` Penilaian Components

> **Status:** ✅ Done

## Initial state

Five near-identical penilaian components exceed 300 lines:

| File | Lines |
|---|---|
| `apps/web/src/components/penilaian/BlockSyarat.vue` | 539 |
| `apps/web/src/components/penilaian/BlockDiklat.vue` | 535 |
| `apps/web/src/components/penilaian/Block360.vue` | 486 |
| `apps/web/src/components/penilaian/BlockManajerial.vue` | 481 |
| `apps/web/src/components/penilaian/BlockBidang.vue` | 481 |

They all share the same skeleton:

- a `q-card` header section (title, subtitle with scale, **Subtotal** readout),
- an `ItemRow` loop (per-item preview, "something wrong" toggle, alasan, override `q-select`, disabled/locked wiring),
- a **Sub Result section**: "Ubah / Override" edit toggle, Keterangan/Rekomendasi callout blocks with "Otomatis"/"Manual Override" chips, reset-to-auto, total-skor readout.

Extraction precedents already exist: `usePenilaianForm.ts` (shared form state), `lib/preview.ts` (shared calc functions), `ItemRow.vue`, `PenilaianHeaderBar.vue`, `PenilaianSubmitDialog.vue`.

## Goal

Each `Block*` under 300 lines, with **no behavioral or visual change**. `StandarBlockForm.vue` (admin, 500 lines) is **out of scope** — a separate later ticket.

## Shared conventions (resolved)

- Extract shared presentational pieces into `apps/web/src/components/penilaian/`:
  - `BlockSectionHeader.vue` — title, subtitle/scale, subtotal readout.
  - `SubResultSection.vue` — edit/override toggle, callout blocks, chips, reset, total-skor. Props for labels, keterangan, rekomendasi, override flags; events for edit/override/reset.
- Keep per-dimension logic (which labels/options/previews) in the parent or `usePenilaianForm` — the shared components stay presentational and prop-driven.
- Reuse existing `ItemRow.vue` as-is.
- Do **not** introduce any `any` (010e flips the rule to error). Fix the existing `BlockSyarat.vue:434` `as any`.
- Follow the design tokens in `apps/web/src/css/quasar.variables.scss` (semantic colors, existing classes like `bg-stone-800`, `border-left-primary`, `callout-block`).
- No new CSS files unless a class is genuinely shared; reuse existing classes.

## Definition of done

- [x] `BlockSectionHeader.vue` + `SubResultSection.vue` created; all 5 blocks use them (no duplicated header/sub-result markup remains).
- [x] `wc -l` for all 5 `Block*` files < 300.
- [x] No `any` added; `BlockSyarat.vue:434` `as any` removed.
- [x] `bun run check` (vue-tsc) and `bun run build` (quasar build) pass.
- [x] Penilaian flow spot-checked by the user: SesiDetail → penilaian → each dimension tab → save/submit, plus override + reset.

## Files

- new: `apps/web/src/components/penilaian/BlockSectionHeader.vue`, `apps/web/src/components/penilaian/SubResultSection.vue`
- edited: `apps/web/src/components/penilaian/{BlockSyarat,BlockDiklat,Block360,BlockManajerial,BlockBidang}.vue`
- possibly: `apps/web/src/composables/usePenilaianForm.ts` (only if shared logic is extracted; keep it cohesive)

## Acceptance tests

- `wc -l` on the 5 files all < 300.
- `bun run check` + `bun run build` exit 0.
- No functional change: same API calls, same save/submit payloads, same computed labels.
- User-confirmed visual parity on the penilaian screen.
