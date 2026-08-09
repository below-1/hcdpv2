# 010e — Flip `.vue` `no-explicit-any` to Error

> **Status:** ✅ Done

## Initial state

- After 010a, `no-explicit-any` is `warn` for `.vue` files (0 errors required). `~30` `any` sites remain in `apps/web/src`.
- After 010d, `BlockSyarat.vue` no longer has its `as any`.

## Goal

Remove every remaining `any` in `apps/web/src` and make the rule `error` for `.vue` — the repo ends fully `any`-free.

## Shared conventions (resolved)

- `catch (err: any)` → `catch (err)` when unused, or `catch (err: unknown)` with narrowing when the value is used.
- ag-grid `field: (row: any)` / `onRequest(props: any)` → type rows as `unknown`/`Record<string, unknown>` or the narrowest local type; never `as any` escapes.
- Timers/refs: `let searchTimeout: any` → `ReturnType<typeof setTimeout> | null`.
- `usePenilaianForm.ts:99,108` `item.label as any` → narrow to the real union type (see `@hcdp/domain` label types / `lib/preview.ts` signatures) — if the underlying signature is loose, fix the signature in `lib/preview.ts`, don't cast.
- Preserve runtime behavior exactly; no refactors beyond removing `any`.

## Known sites (non-exhaustive — re-grep to confirm)

- `components/admin/DefaultKompetensiEditor.vue:127`, `components/admin/AssignForm.vue:155`
- `composables/usePenilaianForm.ts:99,108`
- `pages/AsnListPage.vue:59,89,114`, `pages/StandarDetailPage.vue:190,207,299`, `pages/SesiDetailPage.vue:319,345,363,384`, `pages/StandarFormPage.vue:221,247`, `pages/AsnDetailPage.vue:110`, `pages/JabatanListPage.vue:215`, `pages/FinalisasiPage.vue:106`, `pages/KelompokJabatanPage.vue:144,162`, `pages/SesiNewPage.vue:63,84`, `pages/ImportPage.vue:39`, `pages/JabatanAutoPage.vue:87,97`, `pages/penilai/PenilaianListPage.vue:168`

## Definition of done

- [x] `rg "\bany\b" apps/web/src` → no matches.
- [x] `eslint.config.js`: `no-explicit-any` is `error` for `.vue` (and `.ts`).
- [x] `bun run lint` → 0 errors, 0 warnings.
- [x] `bun run check` (vue-tsc) passes; web app still builds (`bun run build`).

## Files

- `eslint.config.js`
- `apps/web/src/**/*.vue`, `apps/web/src/composables/usePenilaianForm.ts`, possibly `apps/web/src/lib/preview.ts` (signature fixes only)

## Acceptance tests

- `bun run lint` exits 0 with no warnings.
- `rg "\bany\b" apps/web/src` returns nothing.
- `bun run check` + `bun run build` exit 0.
