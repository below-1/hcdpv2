# 010b — Rename `apps/api/src/domain` → `apps/api/src/boundary`

> **Status:** ✅ Done

## Initial state

- `apps/api/src/domain/{ports.ts, errors.ts}` holds the API's hexagon boundary: repo port interfaces (`Repositories`, `*Repo`) and shared error helpers.
- Its name collides with `packages/domain` (business domain), which is confusing for agents and humans grepping "domain".
- It is imported by **36 sites across ~30 files** (`routes/*`, `services/*`, `auth/*`, `infra/memory.ts`, `*.test.ts`) via `from '../domain/ports'` / `from '../domain/errors'`.

## Goal

Pure path rename. No export, type, or behavior change. This is mechanical and low-risk.

## Shared conventions (resolved)

- Keep filenames `ports.ts` and `errors.ts`.
- All exports unchanged (`Repositories`, `AppError`, `validation`/`forbidden`/`conflict`/`blocked`/`notFound`, etc.).
- Only import paths change: `../domain/...` → `../boundary/...`.
- Must remain lint-green from 010a (no `any` introduced, boundary rules intact).

## Definition of done

- [x] `git mv apps/api/src/domain/ports.ts apps/api/src/domain/errors.ts` → `apps/api/src/boundary/` (also add a `.gitkeep` or leave the empty dir removed — the dir should not remain).
- [x] Update all import sites (find with `rg "from ['\"].*\.\./domain" apps/api/src`).
- [x] Grep acceptance: `rg "src/domain|/domain/|from ['\"]\.\./domain" apps/api` → no matches.
- [x] `bun run lint`, `bun run check`, `bun run test` all pass.

## Files

- moved: `apps/api/src/boundary/{ports.ts, errors.ts}`
- import updates across `apps/api/src/routes/*`, `services/*`, `auth/*`, `infra/memory.ts`, `*.test.ts`

## Acceptance tests

- `rg "domain" apps/api/src` shows only `@hcdp/domain` (the package), never the local path.
- `bun run lint`, `bun run check`, `bun run test` exit 0.
- `git diff` shows only moved files + import line changes (no logic diff).
