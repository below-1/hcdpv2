# hcdpv2

Bun workspace monorepo shell untuk aplikasi penilaian kompetensi.

## Struktur

- `apps/api` — backend API (Hono, ticket 004).
- `apps/web` — frontend SPA (Vue 3 + Quasar, ticket 005).
- `packages/domain` — tipe, enum, logika skoring (`@hcdp/domain`, ticket 002).
- `packages/contract` — skema API Zod (`@hcdp/contract`, ticket 003).
- `knowledges/` — dokumen spesifikasi (SPEC, UI-SPEC) dan aset desain.
- `tickets/` — ticket implementasi.

## Perintah

```sh
bun install
bun run dev          # dev serentak di apps
bun run check        # tsc di semua workspace
bun run build        # build semua apps
bun run db:generate  # drizzle-kit generate (di apps/api)
bun run db:push      # drizzle-kit push (di apps/api)
bun run db:migrate   # drizzle-kit migrate (di apps/api)
bun run db:studio    # drizzle-kit studio (di apps/api)
```

Konfigurasi bersama di root: `package.json` (workspaces), `tsconfig.base.json` (di-extend tiap workspace), `.env` / `.env.example`.
