# Agent Guide — hcdpv2

Bun workspace monorepo: `apps/*` (api, web) + `packages/*` (domain, contract). TypeScript strict via
`tsconfig.base.json` (extended by each workspace). Root holds shared config only.

## Commands

- `bun install` — install workspace dependencies
- `bun run dev` — dev serentak di apps
- `bun run check` — tsc (`--noEmit`) per workspace
- `bun run build` — build semua apps
- `bun run db:push` / `db:migrate` / `db:generate` / `db:studio` — Drizzle commands (di `apps/api`)

## Design tokens

The UI theme is defined as design tokens in `knowledges/layout.css` — it is the single
source of truth. Read it before writing any UI styles.

- **Raw ramps:** `gold` (primary brand), `ink` (accent/warm black), `stone` (default neutrals).
  Build utilities: `bg-gold-500`, `text-ink-900`, `border-stone-200`.
- **Semantic tokens** (prefer these): `bg-primary`, `text-primary-foreground`,
  `bg-primary-subtle`, `bg-accent`, `text-accent-foreground`, `text-muted-foreground`,
  `bg-surface`, `bg-surface-muted`, `border-border`, `border-border-subtle`,
  `bg-background`, `text-foreground`, `shadow-surface`, `shadow-raised`,
  `rounded-card`, `ring-ring`.
- **Dark mode:** class-based via `.dark` on `<html>` (set by default in `src/app.html`).
  Toggle with `dark:` variants or by removing/adding the class.
- **Status colors** (success/warning/danger): use Tailwind's built-in green/amber/red ramps.

Prefer semantic utilities over raw ramps unless a specific shade is intentional.
