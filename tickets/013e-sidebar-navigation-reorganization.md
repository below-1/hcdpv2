# 013e — Sidebar Navigation Hierarchy Reorganization

> **Status:** 📝 Todo

## Goal

Reorganize the sidebar navigation drawer in `MainLayout.vue` to only list primary top-level destination pages for the active user role, hiding secondary detail, edit, and creation sub-routes (e.g. `/asn/:id/edit`, `/asn/:id`, `/standar/new`, `/sesi/new`, `/kelompok/:id/edit`).

## Proposed Scope

- **Web UI (`apps/web`)**:
  - `MainLayout.vue` & `routes.ts`:
    - Add explicit route meta flag `sidebar: true` on primary top-level routes:
      - Admin: Dashboard (`/`), Daftar ASN (`/asn`), Kelompok Jabatan (`/kelompok`), Daftar Jabatan (`/jabatan`), Standar (`/standar`), Sesi (`/sesi`).
      - Penilai: Dashboard (`/`), Sesi (`/sesi`), Standar (`/standar`).
      - ASN: Profil Saya (`/profil`), Hasil Penilaian (`/hasil`).
    - Filter sidebar items by `meta.sidebar === true` and role access.
- **Verification**:
  - Run `bun run check`, `bun run lint`, `bun run test`, `bun run build`.

## Definition of Done

- [ ] Sidebar drawer lists clean, top-level primary links only per active role.
- [ ] Detail, edit, and creation sub-routes hidden from sidebar drawer.
- [ ] `bun run check`, `bun run lint`, `bun run test`, `bun run build` exit 0.
