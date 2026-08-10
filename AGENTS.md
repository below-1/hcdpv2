# Agent Guide — hcdpv2

Bun workspace monorepo: `apps/*` (api, web) + `packages/*` (domain, contract). TypeScript strict via
`tsconfig.base.json` (extended by each workspace). Root holds shared config only.

## Commands

- `bun install` — install workspace dependencies
- `bun run dev` — dev serentak di apps
- `bun run lint` — ESLint across apps + packages (contract-first layering enforced)
- `bun run check` — typecheck per workspace (tsc di api/domain/contract, vue-tsc di web)
- `bun run test` — unit tests (api, domain, contract)
- `bun run build` — build semua apps (quasar build di web)
- `bun run db:generate` / `db:check` / `db:migrate` / `db:studio` — Drizzle commands (di `apps/api`, pending ticket 007)

## Architecture

Contract-first, hexagonal. Flow: request → Hono route (validates via `@hcdp/contract` zod) →
service (business logic) → port (`apps/api/src/boundary/ports.ts`) → repo impl.
Dependency direction `contract → domain`; apps depend on both, no reverse imports — enforced by
`bun run lint`. Web uses a single typed API client (`apps/web/src/api/client.ts`) that validates
every response against `@hcdp/contract`.

## Design tokens

The UI theme is defined as design tokens in `apps/web/src/css/quasar.variables.scss` — it is
the single source of truth (port of the old Tailwind `knowledges/layout.css`, now removed). Read it before
writing any UI styles. Web stack is **Vue 3 + Quasar 2** (no Tailwind/React).

- **Raw ramps:** `gold` (primary brand), `ink` (accent/warm black), `stone` (default neutrals),
  exposed as Quasar brand colors.
- **Semantic colors (prefer these):** `$primary` (gold) / `$dark`, `$accent` (ink),
  `$background`, `$card`, `$separator`; use `bg-primary`, `text-grey-8`, `separator`, etc.
- **Dark mode:** Quasar `Dark` plugin (`.body--dark` on `<body>`), default on.
- **Status colors** (success/warning/danger): Quasar `positive` / `warning` / `negative`.

Prefer semantic colors over raw ramps unless a specific shade is intentional.

## Search

Use `rg` (ripgrep) for any text/code search — never `grep`. Faster, respects `.gitignore`,
recursive by default, line numbers included. E.g. `rg "pattern" apps/api`.

## Database workflow

Schema changes go through **migrations only** — `db:push` does not exist. The generated migration
is the single source of truth for the applied DB.

- Change schema → run `bun run db:generate` → **commit the generated migration**. Never hand-edit
  migration files; regenerate instead.
- Apply to DB via `bun run db:migrate`. It refuses when `db:check` reports schema drift
  (generate-before-migrate enforced).
- `bun run db:check` detects schema↔migration drift (regenerates into temp dir, diffs against
  committed `drizzle/`) — wired into the root `bun run check`, so every agent/human typecheck run
  doubles as the drift gate (this repo has no CI server).
- Draft-only scratch via `db:studio`. Never apply schema to the DB any other way.

## Ticket workflow

- Before starting work on a ticket, create a **new branch** for it (e.g. `feat/<ticket>` / `fix/<ticket>`).
- After finishing a ticket, **update the ticket file**: mark status (`✅ Done`) and reflect what was implemented.
- Generate a commit for the ticket's changes on the feature branch.
- **Do NOT merge back to main/master automatically**. Wait for explicit user instruction before merging back to main/master branch.

## Commit Rule

Do not make git commits unless explicitly instructed by the user (working on a ticket per the workflow above counts as explicit instruction).
