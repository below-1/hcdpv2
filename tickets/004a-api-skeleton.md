# 004a — API Skeleton (Hono, CORS, Health, In-Memory Stores)

> **Status:** ✅ Done (implemented in `c7b537c`)

## Initial state

- `@hcdp/domain` + `@hcdp/contract` exist (tickets 002/003).
- No backend yet; no routes, CORS, or services. Monorepo has empty `apps/api`.

## Goal

Create `apps/api` — a **Hono app that evolves, not a disposable mock** (decision: API skeleton with in-memory storage). Build the storage-agnostic foundation and the repository interfaces. **No import / master-data / penugasan / penilaian features yet** — those are 004b and 004c. Ticket 007 only swaps in-memory storage → Drizzle.

## Shared conventions (resolved)

- **Config:** `PORT` (default `3000`), `CORS_ORIGIN` (default `http://localhost:5173`), `DATABASE_URL` (unused until 007a). Load via `bun --env-file`.
- **Routing:** everything mounted under `/api`; single error handler → contract `{ error: { code, message, details? } }`; codes `VALIDATION` / `NOT_FOUND` / `CONFLICT` / `BLOCKED` / `FORBIDDEN`.
- **Dev role:** read from `X-Dev-Role` header, default `admin`; exposed via `c.get('role')`.
- **Ports & adapters:** services depend on repository interfaces (ports) in `src/domain/ports.ts`; this ticket provides an in-memory implementation; 007b swaps it for Drizzle without touching services.

## Definition of done

- [x] `apps/api` `package.json`: deps `hono`, `@hcdp/domain` (`workspace:*`), `@hcdp/contract` (`workspace:*`); devDeps `@types/node`; scripts `dev` (`bun --watch --env-file=../../.env src/index.ts`), `check` (`tsc --noEmit`), `test` (`bun test`).
- [x] `apps/api/tsconfig.json` — `"include": ["src"]`.
- [x] `src/index.ts` — Hono app, `hono/cors` allowing `CORS_ORIGIN`, `GET /api/health` → 200 `{ status: 'ok' }`, mount route modules, global error handler, listen on `PORT`.
- [x] `src/domain/ports.ts` — repository interfaces for Kompetensi, KelompokJabatan, Jabatan, Standar, ASN, Sesi, Penugasan, Penilaian, Pengguna + `AppError`.
- [x] `src/infra/memory.ts` — in-memory stores implementing every port (maps + `crypto.randomUUID()`).
- [x] `src/seed.ts` — realistic fixtures covering all five scoring dimensions + edge cases:
  - [x] 24 master Kompetensi (8 `bidang` + 8 `manajerial` + 8 `360`, names per SPEC §5.4).
  - [x] 4 KelompokJabatan, each with a full default Manajerial/360 set + `nilaiStandard`.
  - [x] ~6 Jabatan (one marked `autoCreated` awaiting review).
  - [x] 2 Standar (one active per jabatan) incl. an empty Diklat `fungsional` standard and an ASN **without** an active standar.
  - [x] 5 ASN covering all five dims + edge cases (`something wrong`, `empty` standard).
  - [x] 2 Sesi, 3 Penugasan (one `disubmit`).
- [x] `src/routes/` — `health.ts` wired; response validated by contract `healthSchema`; other route modules stubbed but mounted empty (populated in 004b/004c).
- [x] CORS allows `CORS_ORIGIN`; `GET /api/health` reachable cross-origin from the web app.

## Files

- `apps/api/package.json`, `apps/api/tsconfig.json`
- `src/index.ts`, `src/config.ts`
- `src/domain/ports.ts`, `src/domain/errors.ts`
- `src/infra/memory.ts`
- `src/seed.ts`
- `src/routes/health.ts`
- `src/**/*.test.ts` — smoke tests.

## Acceptance tests

- `bun run check` passes; `bun run test` passes.
- `bun run dev` starts; `curl http://localhost:3000/api/health` → 200 `{ status: 'ok' }`.
- CORS preflight from `http://localhost:5173` succeeds; from a disallowed origin fails.
- Seed integrity test: exactly one active standar per jabatan; ASN without active standar exists; every dimension represented in seeds.
- Unknown route returns `404` with the contract error shape.
