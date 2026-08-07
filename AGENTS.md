# Agent Guide — hcdpv2

SvelteKit + Tailwind CSS v4 app. TypeScript, runes mode, SQLite via Drizzle (libsql).

## Commands

- `bun run dev` — dev server
- `bun run check` — svelte-check typecheck
- `bun run build` — production build
- `bun run db:push` / `db:migrate` / `db:generate` — Drizzle schema commands

## Design tokens

The UI theme is defined as design tokens in `src/routes/layout.css` — it is the single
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
