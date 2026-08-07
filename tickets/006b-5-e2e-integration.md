# 006b-5 — E2E Integration (full admin flow)

> **Status:** ✅ Done
> Umbrella: [006b](006b-admin-screens.md). Runs after 006b-1 … 006b-4.

## Initial state

- All admin chunks shipped; penilai submission exists (006a); API lifecycle exists (004b/004c).

## Goal

Script the **full end-to-end flow** against the seed/in-memory API and close cross-chunk integration gaps. The chain **ends at finalize** — result visibility is verified in 006c (Q7/A).

## Shared conventions

- Full chain: import TSV → build & activate standar → create sesi → assign ASN+penilai → (penilai submits via 006a) → finalize.
- Fragment E2E already owned per chunk; this ticket owns the single integration script + in-situ state checks.
- `ResultSummary` rendering reused from 006b-4.

## Definition of done

- [x] Scripted (manual + API-driven UI test) full chain above ends at finalize → `selesai`.
- [x] Cross-chunk links verified: import banner → `/jabatan/auto` → confirm clears badge; jabatan CTA → `/standar/new`; block-without-standar → link to jabatan/standar; detail versions → `/standar/[id]`.
- [x] Every admin screen's loading/empty/error states exercised in situ; re-fetch invalidation after each mutation.
- [x] `bun run check` + `bun run build` pass; admin can run the full flow end-to-end against seed data.

## Files

- E2E spec/script (`scripts/e2e` or Playwright/API-driven, as available) + fixes to any cross-chunk integration bug.

## Acceptance tests

- Full chain runs green on seed data; every screen has loading/empty/error states.
- Results visible to the ASN role is deferred to 006c (this ticket stops at finalize).
