# 032j — Web Bearer Header + Blob CSV Export

> **Status:** ⏳ Open
> **Parent:** [032-deploy-vercel-render.md](032-deploy-vercel-render.md)

## Problem

API will require `Authorization: Bearer <token>`, but the web client only sends
`X-Dev-Role`/`X-Dev-User-Id`. And `SesiDetailPage.vue:75` downloads the potensi CSV via a
plain `:href` link → browser navigation carries **no** Authorization header → 401 under
bearer auth.

## Scope

**`apps/web/src/api/client.ts` (request fn, ~line 89):**
- Add `Authorization: Bearer ${import.meta.env.VITE_API_TOKEN}` to headers when the env var
  is set; keep existing role/user-id headers (role flow unchanged).

**`apps/web/src/env.d.ts`:** add `VITE_API_TOKEN?: string`.

**`apps/web/src/pages/SesiDetailPage.vue` (line 75):**
- Replace `:href` download with a fetch → blob → object URL download carrying the Bearer
  header (via the api client), or an `api.sesi.exportPotensi()` method that returns a Blob.
- `client.ts:210` `exportPotensiUrl` removed or repurposed accordingly.

## Tests

- `bun run --filter @hcdp/web check` (vue-tsc) green.
- Manual: local API with `API_AUTH_TOKEN` set → web CRUD + CSV export + potensi import work.

## Definition of Done

- [ ] Bearer header sent on all requests; CSV export works under bearer auth.
- [ ] Web check green; full `bun run check` pass.
