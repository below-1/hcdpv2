# 005 — Web SPA Shell (Vue + Quasar)

> **Status:** ✅ Done

## Initial state

- No frontend. Design tokens exist in `knowledges/layout.css` (Tailwind `@theme`, still present until this ticket moves them).
- `@hcdp/domain` + `@hcdp/contract` exist; the API skeleton (ticket 004) runs on a separate origin with CORS.

## Goal

Create `apps/web` — a **Vue 3 SPA built with Quasar 2** that becomes the foundation for every UI-SPEC screen. Chosen over React for fewer moving parts: one CLI/toolchain, a built-in component library (no shadcn/Base UI vendoring), and bundled routing/state (decision 2026-08-07).

## Shared conventions (resolved)

- **Toolchain:** `@quasar/cli` + `@quasar/app-vite` (bundles Vite 8 + `@vitejs/plugin-vue` + Sass). No Tailwind, no TanStack Query, no React Router.
- **Stack (exact-pinned for this registry):** `quasar@2.24.0`, `@quasar/extras@2.0.2`, `vue@3.5.41`, `vue-router@5.2.0`, `pinia@4.0.2`, `@hcdp/contract`/`@hcdp/domain` (workspace). Dev: `@quasar/cli@5.0.5`, `@quasar/app-vite@3.5.0`, `typescript@5.9.3` (vue-tsc 3.x needs TS 5), `vue-tsc@3.3.9`.
- **Dev server port `5173`** (`devServer.port`) to match the existing `CORS_ORIGIN=http://localhost:5173` in `.env`.
- **Design tokens:** moved from `knowledges/layout.css` (Tailwind `@theme`) into Quasar SCSS variables — `src/css/quasar.variables.scss` becomes the single source of truth; gold/ink/stone ramps mapped to Quasar brand colors (`$primary` = gold, `$dark` = ink, plus background/surface/border). Dark mode via Quasar `Dark` plugin (class on `<html>`).
- **Dev role:** no auth; `X-Dev-Role` header (`admin`/`penilai`/`asn`), default `admin` — stored in pinia (`stores/role.ts`) + localStorage.
- **Typed API client:** `src/api/client.ts` mirrors the contract-first pattern — fetch wrapper that sends `X-Dev-Role`, validates responses with `@hcdp/contract` Zod schemas, throws on contract failure. Server state via composables + pinia (no query library).

## Definition of done

- [x] `src/css/quasar.variables.scss` ports the gold/ink/stone tokens from `knowledges/layout.css`; old `layout.css` removed from the monorepo; `AGENTS.md` + `UI-SPEC` U3.1 point to the new token source.
- [x] `quasar.config.ts`: `devServer.port: 5173`, `Dark` plugin, brand colors from the tokens.
- [x] Quasar component library used throughout (no vendored shadcn/Base UI): `QLayout`/`QDrawer`/`QHeader` shell, `QList` nav, `QMenu` role switcher.
- [x] `src/api/client.ts`: fetch client that throws on contract validation failure; types inferred from `@hcdp/contract`.
- [x] Route stubs per role (admin / penilai / asn) registered in vue-router with `meta` + `beforeEach` guard.
- [x] Dev role-switcher works (switches roles without login; nav adapts per role).
- [x] Shell renders and calls `/api/health` through CORS successfully.
- [x] `bun run check` (vue-tsc) + `bun run build` (quasar build) pass.

## Files

- `apps/web/package.json` — deps + scripts (`dev: quasar dev`, `build: quasar build`, `check: vue-tsc --noEmit`).
- `apps/web/quasar.config.ts`
- `src/css/quasar.variables.scss` (design tokens, single source of truth)
- `src/main.ts` — `createApp`, Quasar install, pinia, router.
- `src/router/index.ts`, `src/router/routes.ts` — per-role stubs + guard.
- `src/stores/role.ts` — dev role store (localStorage, default `admin`).
- `src/api/client.ts` — typed fetch client (Zod-validated, `X-Dev-Role`).
- `src/layouts/MainLayout.vue` — `QLayout` + `QDrawer` (role nav) + `QHeader` (title, health, `QMenu` role switcher) + `<RouterView/>`.
- `src/pages/**` — 18 route stubs per role via a shared `StubPage.vue`.

## Acceptance tests

- `bun run check` passes; `bun run build` passes.
- `bun run dev` starts both apps; web reachable at `http://localhost:5173`.
- CORS preflight from `http://localhost:5173` succeeds; `/api/health` returns 200 through the browser origin.
- Role switch (admin/penilai/asn) updates nav items and `/api/pengguna/me` shows the role's user.
