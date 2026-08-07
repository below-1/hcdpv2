# 003 — `@hcdp/contract` (Zod API Schemas)

> **Status:** ✅ Done (implemented in `83f5419`)

## Initial state

- `@hcdp/domain` already exists (ticket 002): entity types + scoring logic.
- No HTTP contract yet (request/response shapes) for the REST API.

## Goal

Create `packages/contract` (`@hcdp/contract`) — **the single source of truth for the wire format** of the entire Hono API, consumed by the backend (route validation + type inference) AND the frontend (response validation + typed fetch client). Full-stack Zod validation (decision: both sides).

Schemas reference entities in `@hcdp/domain`; do not duplicate enum definitions — import from domain when possible so there is a single domain source of truth.

## Shared conventions (resolved)

- **Raw-TS consumption:** `package.json` exports `./src/index.ts` (same pattern as `@hcdp/domain`); `tsconfig.json` uses `"include": ["src"]`.
- **Endpoint base:** everything under `/api`. **This module is the single source of truth for the endpoint inventory** — tickets 004a/b/c implement exactly these.
- **Dev role:** no auth; role sent as `X-Dev-Role` header (`admin`/`penilai`/`asn`), server default `admin`.
- **Error shape:** `{ error: { code, message, details? } }` with codes `VALIDATION` / `NOT_FOUND` / `CONFLICT` / `BLOCKED` / `FORBIDDEN`.
- **`something wrong` / `empty`:** represented explicitly in `skalaNilai`; `empty` (diklat) and "no requirement" (syarat) are derived from an empty standard, never chosen by the penilai.

## Endpoint inventory

| Method & path | Purpose |
|---|---|
| `GET /api/health` | `{ status: 'ok' }` |
| `GET /api/pengguna/me` | current dev role (from `X-Dev-Role`) |
| `GET /api/kompetensi` | master kompetensi list (filter by `kategori`) |
| `GET\|POST /api/kelompok-jabatan` | list / create |
| `GET\|PATCH\|DELETE /api/kelompok-jabatan/:id` | detail / update / delete |
| `PUT /api/kelompok-jabatan/:id/kompetensi-default` | set default Manajerial/360 set + `nilaiStandard` |
| `GET\|POST /api/jabatan` | list (incl. `autoCreated` flag) / create |
| `GET /api/jabatan/auto` | jabatan auto-created by import, awaiting review |
| `GET\|PATCH /api/jabatan/:id` | detail / confirm or change kelompok |
| `GET\|POST /api/standar` | list / create (optionally copy-from-active) |
| `GET\|PATCH /api/standar/:id` | detail (read) / edit draft |
| `POST /api/standar/:id/aktivasi` | activate (deactivates other versions) |
| `GET /api/asn` | list (search `q`, filter `jabatanId`) |
| `GET /api/asn/:id` | detail (profile + history + finalized results) |
| `POST /api/asn/import` | multipart TSV/CSV upload → `ImportBatch` summary |
| `GET\|POST /api/sesi` | list / create (`draft`) |
| `GET\|PATCH /api/sesi/:id` | detail (incl. assignments, progress) / activate / deactivate |
| `POST /api/sesi/:id/finalisasi` | finalize (requires all assignments `disubmit`) |
| `GET\|POST /api/sesi/:id/penugasan` | list assignments / assign ASN+penilai |
| `PATCH\|DELETE /api/penugasan/:id` | change penilai / delete while `belum` |
| `GET /api/penugasan/:id/penilaian` | full assessment context (snapshot + ASN data + current values) |
| `PUT /api/penugasan/:id/penilaian` | save draft (input value, final label, `alasan`, catatan) |
| `POST /api/penugasan/:id/submit` | submit (validates all required items) |
| `POST /api/penugasan/:id/buka-kembali` | admin reopen — input locked, label-only editable |

## Definition of done

- [x] Schema module per resource:
  - [x] `asn.ts` — list, detail, import results (`ImportBatch`).
  - [x] `jabatan.ts` & `kelompok-jabatan.ts` — CRUD + set default competencies.
  - [x] `standar.ts` — CRUD/version/activation, Bidang/Diklat/Syarat dimensions + Manajerial/360 override.
  - [x] `sesi.ts` & `penugasan.ts` — create/manage session, assign (1:1, snapshot), status.
  - [x] `penilaian.ts` — save label/nilaiKonversi per item (Bidang/Manajerial/360/Diklat/Syarat), submit assignment, finalize.
  - [x] `import.ts` — upload TSV/CSV, `ImportBatch` summary.
  - [x] `pengguna.ts` — role (for dev role switcher).
  - [x] `api.ts` — shared helpers: error shape, `z` re-export, page meta.
- [x] Each module exports the Zod schema + inferred `z.infer` types.
- [x] `package.json` `exports` points to raw `.ts` (source consumption); `"include": ["src"]` in tsconfig; `check` script.
- [x] `bun run check` (tsc) passes.

## Files

- `packages/contract/package.json` — add `exports` + `check` script.
- `packages/contract/tsconfig.json` — `"include": ["src"]`.
- `src/api.ts`, `src/asn.ts`, `src/jabatan.ts`, `src/kelompok-jabatan.ts`, `src/standar.ts`, `src/sesi.ts`, `src/penugasan.ts`, `src/penilaian.ts`, `src/import.ts`, `src/pengguna.ts`, `src/index.ts`.

## Acceptance tests

- For each resource module, a `src/*.test.ts` (bun test) asserts:
  - a valid payload parses and `z.infer` type is inferred (tsc covers type side);
  - invalid payloads (missing field, wrong enum, wrong type) are rejected with a meaningful Zod error;
  - every enum that comes from `@hcdp/domain` is imported, not redefined (grep-checked in review).
- A schema "round-trip" test: `GET /api/penugasan/:id/penilaian` response schema parses a representative payload built from the 004a seed fixture.
