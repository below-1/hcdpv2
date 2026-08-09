# 013e — Sidebar Navigation Hierarchy Reorganization

> **Status:** ✅ Done

## Goal

Reorganize the sidebar navigation drawer in `MainLayout.vue` to only list primary top-level destination pages for the active user role, hiding secondary detail, edit, and creation sub-routes (e.g. `/asn/:id/edit`, `/asn/:id`, `/standar/new`, `/sesi/new`, `/kelompok/:id/edit`).

## Implemented Scope

- **Web UI (`apps/web`)**:
  - [routes.ts](file:///home/jorda/hcdpv2/apps/web/src/router/routes.ts):
    - Added `sidebar?: boolean` property to `RouteMeta` interface.
    - Tagged top-level primary destination routes with `sidebar: true`:
      - Admin: Dashboard (`/`), Daftar ASN (`/asn`), Kelompok Jabatan (`/kelompok`), Daftar Jabatan (`/jabatan`), Standar (`/standar`), Sesi (`/sesi`).
      - Penilai: Dashboard (`/`), Sesi (`/sesi`), Standar (`/standar`).
      - ASN: Profil Saya (`/profil`), Hasil Penilaian (`/hasil`).
  - [MainLayout.vue](file:///home/jorda/hcdpv2/apps/web/src/layouts/MainLayout.vue):
    - Filtered `navItems` computed property by `r.meta?.sidebar === true && roles.includes(role.value)`.
- **Verification**:
  - `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0 clean.

## Definition of Done

- [x] Sidebar drawer lists clean, top-level primary links only per active role.
- [x] Detail, edit, and creation sub-routes hidden from sidebar drawer.
- [x] `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0.
