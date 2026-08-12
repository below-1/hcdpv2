# 032h — Vercel Entry + Bundle

> **Status:** ⏳ Open
> **Parent:** [032-deploy-vercel-render.md](032-deploy-vercel-render.md)

## Problem

No Vercel deploy path: Bun's `Bun.serve` (index.ts:79) doesn't run on Vercel's Node runtime;
`createApp` migrates+seeds on boot when only a db is passed (index.ts:36-37) — wasteful and
unsafe on cold starts; and workspace packages (`@hcdp/contract`, `@hcdp/domain`) export raw
`.ts` source which Vercel's Node runtime cannot import.

## Scope

**New `apps/api/src/vercel.ts`:**
- `createDb(config.databaseUrl)` → `createDrizzleRepositories(db)` →
  `createApp({ repos, seed: false })` → `export default handle(app)` from `hono/vercel`.
- **Pass `repos`, not just `db`** → skips migrate/seed on boot entirely.

**`apps/api/package.json`:**
- deps: `@hono/vercel`; devDeps: `esbuild`.
- `build`: `esbuild src/vercel.ts --bundle --platform=node --format=esm --outfile=dist/index.mjs`
  with workspace packages (`@hcdp/*`) **bundled in** (TS source), hono/zod/drizzle/libsql can
  be bundled or externalized consistently.

**`vercel.json` (repo root):**
- `rootDirectory: apps/api`, build command `bun install && bun run --filter @hcdp/api build`,
  `functions: { "dist/index.mjs": { maxDuration: 60, runtime: "nodejs" } }`.
- Verify `functions` glob shape at implementation (fallback: `api/` dir pattern if the glob
  doesn't pick up the entry).

## Tests

- `bun run build` produces `dist/index.mjs`.
- Typecheck of `vercel.ts` via `bun run check`.
- Local smoke: `vercel dev` preview (optional, needs `vercel login` + linked project).

## Definition of Done

- [ ] `vercel.ts` entry + esbuild bundle (workspace pkgs inlined) + `vercel.json`.
- [ ] `bun run build` clean; full suite green.
