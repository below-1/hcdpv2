# 005 — Web SPA Shell (React)

## Initial state

- Tidak ada frontend. Design tokens ada di `src/routes/layout.css` SvelteKit lama (masih ada sampai ticket ini memindahkannya).
- `@hcdp/domain` + `@hcdp/contract` ada; API skeleton (ticket 004) jalan di origin terpisah dengan CORS.

## Goal

Buat `apps/web` — SPA React (Vite) yang jadi fondasi semua layar UI-SPEC:

1. Vite + React + Tailwind v4 (`@tailwindcss/vite`).
2. Design tokens dari `layout.css` dipindah ke `@theme` (semantic tokens, dark mode, ramp gold/ink/stone) — `tokens.css`.
3. shadcn/ui diinisialisasi dan di-theme-kan di atas tokens tersebut.
4. React Router (RouterProvider) dengan route stub per peran.
5. TanStack Query (query client) untuk seluruh server state.
6. Typed API client (`lib/api.ts`) memakai `@hcdp/contract` — validasi respons dengan Zod.
7. Dev role-switcher (SPEC §6.7, tanpa auth).

## Definition of done

- `tokens.css` mereplikasi `layout.css` (semantic tokens, dark mode via `.dark`, ramp warna); `layout.css` lama dihapus dari monorepo.
- Komponen shadcn/ui ter-theme-kan pada semantic tokens (`bg-primary`, `bg-surface`, `border-border`, dll).
- `lib/api.ts`: fetch client yang melempar pada gagal validasi kontrak; tipe di-infer dari `@hcdp/contract`.
- Route stub per peran (admin / penilai / asn) terdaftar di RouterProvider.
- Role-switcher dev berfungsi (berpindah peran tanpa login).
- Shell render dan memanggil `/api/health` lewat CORS berhasil.
- `bun run check` (tsc) + `bun run build` lolos.
