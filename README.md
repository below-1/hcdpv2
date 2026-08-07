# hcdpv2

Bun workspace monorepo for a competency assessment application.

## Structure

- `apps/api` — backend API (Hono, ticket 004).
- `apps/web` — frontend SPA (Vue 3 + Quasar, ticket 005).
- `packages/domain` — types, enums, scoring logic (`@hcdp/domain`, ticket 002).
- `packages/contract` — Zod API schemas (`@hcdp/contract`, ticket 003).
- `knowledges/` — specification documents (SPEC, UI-SPEC) and design assets.
- `tickets/` — implementation tickets.

## Running the Project

### Prerequisites

- **Bun** ≥ 1.3 (package manager and runtime for all workspaces).
- Copy `.env.example` to `.env` if not already present (defaults are fine for dev).

### Setup

```sh
bun install
```

### Dev (two servers)

```sh
bun run dev
```

Runs both apps concurrently:

- **API** — `http://localhost:3000` (Hono, `apps/api`, hot-reloaded via `bun run dev` at the root).
  - `/api/health` → `{"status":"ok"}`.
  - Dev auth via the `X-Dev-Role: admin | penilai | asn` header (default `admin`).
- **Web** — `http://localhost:5173` (Vue 3 + Quasar, `apps/web`).
  - Dev role switcher in the top-right toolbar (sends `X-Dev-Role` to the API).

Run a single app:

```sh
bun run --filter './apps/api' dev
bun run --filter './apps/web' dev
```

### Type-check & build

```sh
bun run check    # tsc (api/domain/contract) + vue-tsc (web)
bun run build    # build all apps (quasar build for web)
```

### Database (optional, in `apps/api`)

```sh
bun run db:generate  # drizzle-kit generate
bun run db:push      # drizzle-kit push
bun run db:migrate   # drizzle-kit migrate
bun run db:studio    # drizzle-kit studio
```

### Ports & env

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | API port |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed web origin for CORS |
| `VITE_API_URL` | `http://localhost:3000` | API URL as seen from the web app |
| `DATABASE_URL` | `file:local.db` | SQLite database location |

Shared config lives at the root: `package.json` (workspaces), `tsconfig.base.json` (extended by every workspace), `.env` / `.env.example`.
