# 001 — Repo Restructure ke Monorepo

## Initial state

- Aplikasi SvelteKit tunggal di root repo: `package.json` root, `vite.config.ts`, `src/`, `static/`, `.svelte-kit/`.
- Sudah terpasang: bun, Tailwind v4 (`@tailwindcss/vite`), Drizzle + libsql (`drizzle.config.ts` di root).
- Schema DB hanya placeholder `task` di `src/lib/server/db/schema.ts` (tidak ada di SPEC).
- Design tokens di `src/routes/layout.css` (dipindah di ticket web, bukan dihapus di sini).

## Goal

Konversi root menjadi monorepo `bun workspaces` (`apps/*`, `packages/*`) sebagai shell untuk semua ticket berikutnya. Hapus seluruh mesin SvelteKit. Root hanya menyimpan konfigurasi bersama (scripts, tsconfig base, env, gitignore) dan dokumen (`knowledges/`, `tickets/`).

## Definition of done

- Root `package.json` berisi:
  - `"workspaces": ["apps/*", "packages/*"]`
  - scripts root: `dev` (jalan serentak di apps), `build`, `check`, `db:generate`, `db:push`, `db:migrate`, `db:studio`.
  - dependensi SvelteKit/`@sveltejs/*` dihapus; tersisa hanya tooling root (typescript, dsb. bila perlu).
- `tsconfig.base.json` dibuat (strict, moduleResolution bundler) dan di-extend oleh tiap workspace.
- Direktori `apps/api`, `apps/web`, `packages/domain`, `packages/contract` dibuat dengan `package.json` placeholder minimal (name + private).
- File SvelteKit dihapus: `vite.config.ts`, `svelte.config.*` (bila ada), `.svelte-kit/`, `src/` lama, `static/`, `drizzle.config.ts` root.
- `.env` dan `.env.example` berisi: `DATABASE_URL`, `PORT`, `CORS_ORIGIN`, `VITE_API_URL`.
- `.gitignore` diperbarui (node_modules per workspace, dist, `.env`, `.svelte-kit`).
- `bun install` sukses dan `bun run check` lolos pada workspace kosong.
