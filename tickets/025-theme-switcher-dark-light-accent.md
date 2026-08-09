# 025 — Theme Switcher: Dark/Light + Accent Presets

> **Status:** ✅ Done

## Goal

Theme switcher di header: toggle dark/light (Quasar `Dark` plugin) + pilihan accent
preset (gold default + emerald/sapphire/rose), persist di localStorage.

## Mekanisme (terverifikasi)

- Quasar brand colors compile ke CSS vars `:root { --q-primary; --q-accent; ... }`;
  semua `color="primary"` + `.bg-primary/.text-primary` pakai `var(--q-primary)` →
  override var = propagasi otomatis.
- Dark/light: `Dark` plugin (`$q.dark.set(bool)`, `.body--dark` di `<body>`), default ON.
- `--hcdp-*` sudah punya `:root` (light) + `.body--dark` (dark) — base yang baik.

## Scope

- `stores/theme.ts` (pinia): `dark: boolean`, `accent: 'gold'|'emerald'|'sapphire'|'rose'`,
  persist localStorage.
- `layouts/MainLayout.vue`: tombol toggle `dark_mode`/`light_mode` + menu swatch accent.
- Apply: `$q.dark.set(dark)` + `data-theme` di `<html>`.
- `css/theme.scss`: blok `:root[data-theme=emerald|sapphire|rose]` override `--q-primary`,
  `--q-accent` (+ var `--hcdp-*` bila perlu).

## Implemented Scope

- `stores/theme.ts` (baru) — pinia store: `dark`, `accent`, `setDark` (pakai `Dark.set`
  dari `quasar`), `setAccent` (`data-theme` di `<html>`), `init()`; persist localStorage
  key `hcdp.theme`; `ACCENT_OPTIONS` (gold/emerald/sapphire/rose + warna swatch).
- `css/theme.scss` (baru) — blok `:root[data-theme=emerald|sapphire|rose]` override
  `--q-primary` / `--q-accent` (oklch). Default gold = nilai compiled `quasar.variables.scss`.
- `quasar.config.ts` — `css: ['app.scss', 'theme.scss']`.
- `layouts/MainLayout.vue` — tombol toggle `dark_mode`/`light_mode` + dropdown `palette`
  (swatch aksen, check mark accent aktif); `themeStore.init()` di onMounted.

## Mekanisme

Brand colors Quasar compile ke `var(--q-primary)`/`var(--q-accent)` → semua komponen
`color="primary"` + `.bg-primary/.text-primary` ikut accent otomatis. Dark/light via
plugin `Dark` (`.body--dark`). `--hcdp-*` surfaces adaptif dari ticket 023/024.

## Definition of Done

- [x] Toggle dark/light bekerja & persist (reload dipertahankan).
- [x] Accent preset berpindah instan di semua komponen brand.
- [x] Light mode render benar (landasan ticket 023/024).
- [x] `bun run lint` & `bun run check` pass.
