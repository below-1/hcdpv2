# 006 — Web Features (UI-SPEC Screens)

## Initial state

- SPA shell + routing + typed API client exist (ticket 005).
- API skeleton (ticket 004) serves in-memory data on a separate origin.

## Goal

Implement screens per UI-SPEC, based on the skeleton API:

1. **Penilai** — assessment form per ASN for all five dimensions:
   - Bidang (8 competencies, 4 levels, auto label + adjust).
   - Manajerial & 360 (score 1–5, auto label + override).
   - Diklat (3 kinds, manual subjective label).
   - Syarat (5 items, auto/manual per rule #30).
   - **Live label preview** via `@hcdp/domain` (decision Q1-b) — label changes instantly before submit; submit calls the API which recomputes authoritatively.
2. **Admin** — ASN import (upload + summary), standard builder + version/activation, manage kelompok jabatan & jabatan, create/manage sessions, assign ASN+penilai, finalize results.
3. **ASN** — view their own data & finalized session results (only theirs).

## Definition of done

- Penilai can assess one full assignment (Bidang, Manajerial, 360, Diklat, Syarat) with live labels that change instantly and are **consistent with the server recompute result** on save.
- Admin can run the end-to-end flow: import → standard → session → assign → (penilai submits) → finalize.
- ASN role only sees finalized results.
- `something wrong` and `empty` render per their status; block-when-no-standard shows with a clear message.
- Empty states & error states handled (loading, retry, query invalidation).
- `bun run check` (tsc) + `bun run build` pass.
