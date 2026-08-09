# 012a — Admin ASN Direct Profile Edit

> **Status:** ✅ Done

## Goal

Provide Admin users with direct UI and API capabilities to edit individual ASN profiles (personal info, jabatan, pangkat/golongan, diklat arrays, performance ratings) without requiring full CSV re-import.

## Implemented Scope

- **Contract (`packages/contract/src/asn.ts`)**:
  - Defined `asnUpdateSchema` and `AsnUpdateDTO`.
  - Added unit test in [asn.test.ts](file:///home/jorda/hcdpv2/packages/contract/src/asn.test.ts).
- **API Backend (`apps/api`)**:
  - Added `PATCH /api/asn/:id` endpoint restricted to Admin (`requireRole(c, ['admin'])`).
  - Added `ASNRepo.update(id, input)` in [memory.ts](file:///home/jorda/hcdpv2/apps/api/src/infra/memory.ts).
  - Auto-logs `ASN_JabatanHistory` entry when `jabatanId` changes.
  - Added integration test in [asn.test.ts](file:///home/jorda/hcdpv2/apps/api/src/routes/asn.test.ts).
- **Web UI (`apps/web`)**:
  - Added `api.asn.update(id, payload)` method in [client.ts](file:///home/jorda/hcdpv2/apps/web/src/api/client.ts).
  - Created [AsnEditModal.vue](file:///home/jorda/hcdpv2/apps/web/src/components/asn/AsnEditModal.vue) component.
  - Integrated edit action buttons in [AsnListPage.vue](file:///home/jorda/hcdpv2/apps/web/src/pages/AsnListPage.vue) & [AsnDetailPage.vue](file:///home/jorda/hcdpv2/apps/web/src/pages/AsnDetailPage.vue).

## Definition of Done

- [x] Contract `asnUpdateSchema` & DTO.
- [x] Backend `PATCH /api/asn/:id` endpoint & tests.
- [x] Web `AsnEditModal.vue` integration.
- [x] `bun run lint`, `bun run check`, `bun run test`, `bun run build` exit 0.
