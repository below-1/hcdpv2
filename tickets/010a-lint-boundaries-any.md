# 010a — ESLint + Import Boundaries + `any` Purge

> **Status:** ✅ Done

## Initial state

- No lint tooling anywhere in the repo. `bun run check` is typecheck-only (`tsc`/`vue-tsc`).
- Package boundaries are enforced *only* by workspace `package.json` dependencies — nothing prevents `packages/domain` from importing `zod`/framework code, or a relative cross-app import.
- `any` / `z.any()` in prod code: `apps/api/src/seed.ts:579`, `apps/api/src/services/potensiBatch.ts:18,48`, `apps/api/src/routes/penilaian.ts:15` (`c: any`), `apps/web/src/api/client.ts:156,196,205` (`z.any()` for DELETE + GET potensi).
- `any` in test files: `packages/contract/src/rekap.test.ts:47,55,61`, `apps/api/src/penilaian-route.test.ts:66`, `apps/api/src/e2e.test.ts:40,113`, `apps/api/src/services/potensiBatch.test.ts:42`.

## Goal

Add a **green-on-day-one** lint setup that both checks style *and* enforces the contract-first layering, then purge every `any` in `packages/*` + `apps/api` and the `z.any()` in the web client. This ticket defines the baseline every later ticket (010b–010e) must keep green.

## Shared conventions (resolved)

- **Toolchain:** ESLint 9 **flat config** at root `eslint.config.js`; `typescript-eslint` + `eslint-plugin-vue` + `vue-eslint-parser`. devDeps at root: `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-vue`, `vue-eslint-parser`.
- **Rule level:** `plugin:vue/essential` + `typescript-eslint` recommended only. **No stylistic plugins, no prettier** — the legacy 8.9k-line web app must lint clean without a formatting war.
- **`no-explicit-any`:** `error` for `.ts` (packages + apps/api); `warn` for `.vue` (flip to `error` in 010e).
- **Boundary rules** via `no-restricted-imports` overrides:
  - `packages/domain/**`: ban `zod`, `@hcdp/contract`, `hono`, `vue`, `quasar`, `node:*` (domain stays pure).
  - `packages/contract/**`: ban `@hcdp/api`, `@hcdp/web`, `hono`, `vue`, `quasar`, `node:*` (allow `zod` + `@hcdp/domain`).
  - `apps/api/**`: ban `@hcdp/web`, `vue`, `quasar`.
  - `apps/web/**`: ban `@hcdp/api`, `hono`, `node:*`.
  - Global: ban `@hcdp/api` / `@hcdp/web` imports outside their own package.
- **DELETE responses** are `204 No Content` (empty body) — do NOT change them to `{ ok: true }`. Validate against a `z.undefined()` schema, not an object schema.
- **GET `/potensi`** returns either a full `PenilaianPotensiDTO` **or** `{ penugasanId, items: null, skor: null }` when no record exists — `penilaianPotensiSchema` alone will reject the null variant.

## Definition of done

- [x] Root `eslint.config.js` + devDeps installed; `eslint` runs over `apps/*` + `packages/*`; `.gitignore` excludes any eslint caches.
- [x] Root scripts: `"lint": "eslint ."` and
      `"test": "bun run --filter './apps/api' test && bun run --filter './packages/domain' test && bun run --filter './packages/contract' test"`.
- [x] Purge `any` in api/domain/contract:
  - [x] `seed.ts:579` and `potensiBatch.ts:18,48` — `{} as any` → typed `Record<PotensiItemKey, number>` built via loop (pattern already in `potensiBatch.ts:19-25`).
  - [x] `routes/penilaian.ts:15` — `c: any` → `Context<AppEnv>` from `hono` (imported already).
  - [x] Test-file `any` → typed or `unknown` (e.g. `isRecord` guard in `rekap.test.ts` → `Record<string, unknown>`).
- [x] Web client `z.any()`:
  - [x] Add `noContentSchema = z.undefined()` to `packages/contract` (export from `index.ts`); use for the two DELETE calls (`client.ts:156,196`).
  - [x] Add `penilaianPotensiResponseSchema` to `packages/contract` covering the nullable variant (`items`/`skor` `.nullable()`); use for `getPotensi` (`client.ts:205`).
- [x] `bun run lint` → **0 errors** (vue `no-explicit-any` warnings allowed).
- [x] `bun run check` and `bun run test` pass.

## Files

- new: `eslint.config.js`; `packages/contract/src/delete.ts` + `packages/contract/src/index.ts` (export)
- root `package.json` (devDeps + `lint`/`test` scripts)
- `apps/api/src/seed.ts`, `apps/api/src/routes/penilaian.ts`, `apps/api/src/services/potensiBatch.ts`
- `apps/api/src/**/*.test.ts` (`penilaian-route`, `e2e`, `potensiBatch`)
- `apps/web/src/api/client.ts`
- `packages/contract/src/penilaian.ts` (nullable response schema)

## Acceptance tests

- `bun run lint` exits 0; `bun run check` + `bun run test` exit 0.
- `rg "\bany\b" packages apps/api/src --glob "*.ts"` returns no matches.
- DELETE endpoints still return 204; GET potensi still returns the nullable shape.
- A deliberate `import "zod"` inside `packages/domain` and `import "@hcdp/web"` inside `apps/api` each fail lint.

## Implementation notes

- Added `globals` devDep for browser globals (console/File/Event/...) in `.vue` files; `no-undef` no longer fires in templates.
- Boundary bans are merged per-scope (a later `no-restricted-imports` block overrides earlier ones, so each scope lists its full pattern set).
- Fixed pre-existing lint errors to reach green: unused vars (`asn.ts`, `services/penilaian.ts`, `services/standar.ts`, `preview.ts`, `DashboardPage.vue`, `StandarFormPage.vue`, removed dead `saveChangePenilai` + `updatingPenilai` in `SesiDetailPage.vue`), `require()` → import in `packages/contract/src/penilaian.test.ts`, `vue/multi-word-component-names` ignore for `Block360`, typed the two `as any` in `usePenilaianForm.ts`.
