# 005 — Web SPA Shell (React)

> **Status:** ⏳ Todo

## Initial state

- No frontend. Design tokens exist in the old SvelteKit `src/routes/layout.css` (still present until this ticket moves them).
- `@hcdp/domain` + `@hcdp/contract` exist; the API skeleton (ticket 004) runs on a separate origin with CORS.

## Goal

Create `apps/web` — a React SPA (Vite) that becomes the foundation for every UI-SPEC screen:

1. Vite + React + Tailwind v4 (`@tailwindcss/vite`).
2. Design tokens from `layout.css` moved into `@theme` (semantic tokens, dark mode, gold/ink/stone ramps) — `tokens.css`.
3. shadcn/ui initialized and themed on top of those tokens.
4. React Router (RouterProvider) with route stubs per role.
5. TanStack Query (query client) for all server state.
6. Typed API client (`lib/api.ts`) using `@hcdp/contract` — validate responses with Zod.
7. Dev role-switcher (SPEC §6.7, no auth).

## Definition of done

- [ ] `tokens.css` replicates `layout.css` (semantic tokens, dark mode via `.dark`, color ramps); old `layout.css` removed from the monorepo.
- [ ] shadcn/ui components themed on semantic tokens (`bg-primary`, `bg-surface`, `border-border`, etc.).
- [ ] `lib/api.ts`: fetch client that throws on contract validation failure; types inferred from `@hcdp/contract`.
- [ ] Route stubs per role (admin / penilai / asn) registered in RouterProvider.
- [ ] Dev role-switcher works (switches roles without login).
- [ ] Shell renders and calls `/api/health` through CORS successfully.
- [ ] `bun run check` (tsc) + `bun run build` pass.
