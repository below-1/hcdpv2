# Agent Guide — hcdpv2

Bun workspace monorepo: `apps/*` (api, web) + `packages/*` (domain, contract). TypeScript strict via
`tsconfig.base.json` (extended by each workspace). Root holds shared config only.

## Commands

- `bun install` — install workspace dependencies
- `bun run dev` — dev serentak di apps
- `bun run check` — typecheck per workspace (tsc di api/domain/contract, vue-tsc di web)
- `bun run build` — build semua apps (quasar build di web)
- `bun run db:push` / `db:migrate` / `db:generate` / `db:studio` — Drizzle commands (di `apps/api`)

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

## Commit Rule

Do not make git commits unless explicitly instructed by the user.

@RTK.md
