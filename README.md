# hcdpv2

Bun workspace monorepo for a competency assessment application.

## Structure

- `apps/api` — backend API (Hono, ticket 004).
- `apps/web` — frontend SPA (Vue 3 + Quasar, ticket 005).
- `packages/domain` — types, enums, scoring logic (`@hcdp/domain`, ticket 002).
- `packages/contract` — Zod API schemas (`@hcdp/contract`, ticket 003).
- `knowledges/` — specification document (SPEC) and design assets.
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

### Lint, type-check, test & build

```sh
bun run lint    # ESLint (apps + packages)
bun run check   # tsc (api/domain/contract) + vue-tsc (web)
bun run test    # unit tests (api, domain, contract)
bun run build   # build all apps (quasar build for web)
```

### Database

SQLite via libsql, `DATABASE_URL` (default `file:local.db`). The schema
(`apps/api/src/db/schema.ts`) is the source of truth; changes go through **migrations only**:

1. Change schema → `bun run db:generate` → commit the generated migration. Never hand-edit migration files.
2. Apply → `bun run db:migrate` (refuses if `db:check` reports un-generated schema drift).
3. Verify → `bun run db:check` (regenerates into a temp dir, diffs against committed migrations —
   fails on schema↔migration drift); wired into `bun run check` as the drift gate (no CI server —
   typecheck doubles as CI).
4. Seed dev data (24 kompetensi, 701 ASN, 700 penugasan) → `bun run db:seed` (idempotent: wipes
   then reseeds). `db:seed` also feeds the integration tests.
5. Scratch only → `bun run db:studio`.

There is **no `db:push`**.

### Ports & env

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | API port |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed web origin for CORS |
| `VITE_API_URL` | `http://localhost:3000` | API URL as seen from the web app |
| `VITE_API_LATENCY_MS` | `0` | Dev-only artificial API latency (base ms + jitter up to 400ms) to test loading states |
| `DATABASE_URL` | `file:local.db` | SQLite database location |

Shared config lives at the root: `package.json` (workspaces), `tsconfig.base.json` (extended by every workspace), `.env` / `.env.example`.
