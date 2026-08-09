# 012b — Dedicated ASN Edit Page & Live Diklat Frozen Snapshot

> **Status:** ✅ Done
> **Parent:** [012a-admin-asn-edit.md](file:///home/jorda/hcdpv2/tickets/012a-admin-asn-edit.md)

## Goal

Replace the inline modal edit dialog (`AsnEditModal.vue`) with a dedicated full page route (`/asn/:id/edit`). Enable editing live Diklat lists (`diklatTeknis`, `diklatManajerial`, `diklatFungsional`) using interactive tag/chip inputs. Confirm and test that session assignment captures a frozen `asnSnapshot`, guaranteeing future edits to live ASN records do not modify historical session penugasan data.

## Implemented Scope

- **Web UI (`apps/web`)**:
  - Added `/asn/:id/edit` route in [routes.ts](file:///home/jorda/hcdpv2/apps/web/src/router/routes.ts).
  - Created [AsnEditPage.vue](file:///home/jorda/hcdpv2/apps/web/src/pages/AsnEditPage.vue) for editing all ASN profile fields and managing live Diklat lists via `q-select` chip inputs (`diklatTeknis`, `diklatManajerial`, `diklatFungsional`).
  - Updated edit action buttons in [AsnListPage.vue](file:///home/jorda/hcdpv2/apps/web/src/pages/AsnListPage.vue) and [AsnDetailPage.vue](file:///home/jorda/hcdpv2/apps/web/src/pages/AsnDetailPage.vue) to navigate to `/asn/:id/edit`.
  - Updated [AsnDetailPage.vue](file:///home/jorda/hcdpv2/apps/web/src/pages/AsnDetailPage.vue) Profil tab to display live Diklat lists as chips under "Pendidikan & Diklat Live".
  - Removed deprecated modal component `AsnEditModal.vue`.
- **Backend Verification (`apps/api`)**:
  - Added automated integration test in [asn.test.ts](file:///home/jorda/hcdpv2/apps/api/src/routes/asn.test.ts) verifying live Diklat array updates and confirming that existing session `penugasan.asnSnapshot` remains frozen when live ASN data changes.

## Definition of Done

- [x] Route `/asn/:id/edit` added and protected for Admin.
- [x] Dedicated `AsnEditPage.vue` created with tag/chip input for Diklat lists.
- [x] Redirect to `/asn/:id` on successful save.
- [x] `AsnDetailPage.vue` updated with live Diklat chips.
- [x] `AsnEditModal.vue` deleted.
- [x] Automated test added verifying live ASN edit vs frozen session snapshot.
- [x] `bun run lint`, `bun run check`, `bun run test`, `bun run build` exit 0.
