# 001 — Restructure Repo into a Monorepo

> **Status:** ✅ Done (implemented in `94b521d`)

## Initial state

- A single SvelteKit app at the repo root: root `package.json`, `vite.config.ts`, `src/`, `static/`, `.svelte-kit/`.
- Already installed: bun, Tailwind v4 (`@tailwindcss/vite`), Drizzle + libsql (`drizzle.config.ts` at root).
- The DB schema is only a placeholder `task` in `src/lib/server/db/schema.ts` (not in the SPEC).
- Design tokens in `src/routes/layout.css` (moved in the web ticket, not deleted here).

## Goal

Convert the root into a `bun workspaces` monorepo (`apps/*`, `packages/*`) as the shell for all subsequent tickets. Remove the entire SvelteKit machinery. The root only stores shared configuration (scripts, base tsconfig, env, gitignore) and documents (`knowledges/`, `tickets/`).

## Definition of done

- [x] Root `package.json` contains:
  - [x] `"workspaces": ["apps/*", "packages/*"]`
  - [x] root scripts: `dev` (runs concurrently in apps), `build`, `check`, `db:generate`, `db:push`, `db:migrate`, `db:studio`.
  - [x] SvelteKit/`@sveltejs/*` dependencies removed; only root tooling remains (typescript, etc. if needed).
- [x] `tsconfig.base.json` created (strict, `moduleResolution: bundler`) and extended by each workspace.
- [x] Directories `apps/api`, `apps/web`, `packages/domain`, `packages/contract` created with minimal placeholder `package.json` (name + private).
- [x] SvelteKit files removed: `vite.config.ts`, `svelte.config.*` (if present), `.svelte-kit/`, old `src/`, `static/`, root `drizzle.config.ts`.
- [x] `.env` and `.env.example` contain: `DATABASE_URL`, `PORT`, `CORS_ORIGIN`, `VITE_API_URL`.
- [x] `.gitignore` updated (node_modules per workspace, dist, `.env`, `.svelte-kit`).
- [x] `bun install` succeeds and `bun run check` passes on the empty workspaces.
