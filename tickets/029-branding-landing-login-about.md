# 029 — Branding: Logo, Tagline, Landing / Login / About Pages

> **Status:** ✅ Done

## Problem

Aplikasi tidak punya identitas: nama `hcdpv2` muncul sebagai teks polos di header, tanpa logo,
tagline, landing page, atau jalur masuk yang jelas. `/` langsung membuka dashboard (berasumsi
pengguna sudah login), dan tidak ada halaman publik sama sekali.

## Keputusan (hasil grill)

1. **Logo** — mark abstrak "kompas kompetensi": inline SVG, 6 segmen radar emas (6 dimensi
   penilaian) dengan jari-jari berirama, ring tipis + hub; gold satu-satunya aksen jenuh (selaras
   tiket 028). Wordmark `hcdpv2` Plus Jakarta Sans 800.
2. **Tagline** (Bahasa Indonesia): *"Menilai kompetensi. Menuntun pengembangan."*
3. **Nama brand** tetap `hcdpv2`.
4. **Login gateway nyata** — landing `/`, login `/login`, tentang `/tentang` publik di luar
   MainLayout; area aplikasi butuh sesi. Belum login → redirect ke `/login?redirect=...`.
5. **Login one-click** — 4 akun seed (`u-admin`, `u-1`, `u-2`, `u-3`) via `/api/pengguna/switcher`,
   tanpa sandi (honest demo). Ekspander "semua akun demo" (termasuk ASN) dengan pencarian.
6. **Routing** — landing di `/`, dashboard pindah ke `/dashboard`.

## Implemented Scope

### Baru
- `components/brand/BrandMark.vue` — SVG mark (prop `size`, `dial`).
- `components/brand/BrandLogo.vue` — mark + wordmark (+ subtitle opsional, `stacked`).
- `public/favicon.svg` — mark sebagai favicon (konfirmasi `public/` = dir static Quasar app-vite).
- `layouts/PublicLayout.vue` — shell publik: nav logo + Beranda/Tentang + toggle theme + tombol
  Masuk; footer brand + tagline.
- `pages/LandingPage.vue` — hero (eyebrow, logo besar, tagline, CTA, stagger reveal, radial glow +
  grain), section Fitur (4 kartu), section Alur Kerja (4 langkah).
- `pages/LoginPage.vue` — kartu centered, daftar akun seed one-click, ekspander semua akun demo
  (lazy, pencarian), hint "mode pengembangan".
- `pages/AboutPage.vue` — misi, prinsip (Terukur/Objektif/Transparan), 6 dimensi penilaian, 3
  peran, CTA masuk.
- `lib/role.ts` — helpers `roleLabel`/`roleBadgeColor`/`roleIcon` + `ROLE_DESCRIPTION` (dipakai
  LoginPage; MainLayout di-refactor memakai ini).

### Diubah
- `router/routes.ts` — `publicRoutes` (parent `PublicLayout`, anak `/`, `/login`, `/tentang`, meta
  `public`); dashboard path `/` → `/dashboard`.
- `router/index.ts` — guard: publik diizinkan; authed + landing/login → `/dashboard`; non-authed +
  route ber-auth → `/login` (dengan `?redirect=`); role guard tetap.
- `stores/role.ts` — `authenticated` (persist `hcdp.session`), `setUser` menandai login,
  `logout()`.
- `layouts/MainLayout.vue` — wordmark → `BrandLogo` (link `/dashboard`), tombol keluar, helpers
  role dari `lib/role`, `iconFor('/dashboard')`.
- `index.html` — favicon link, meta description, theme-color, title dipertahankan.
- `pages/NotFoundPage.vue` — halaman 404 sederhana + tombol kembali (bukan stub).

### Tidak disentuh
- API, contract, domain — nol perubahan backend (switcher endpoint sudah ada).
- Tidak ada unit test baru (web tanpa suite unit); verifikasi via lint + typecheck + build + smoke
  test dev.

## Definition of Done

- [x] Logo (SVG komponen) + favicon aktif.
- [x] Tagline Bahasa Indonesia dipakai di hero/landing/footer.
- [x] `/` landing publik, `/login` one-click akun seed, `/tentang` halaman about.
- [x] App digate: belum login → `/login`; login → `/dashboard`; logout → landing.
- [x] Dashboard & seluruh route internal pindah ke `/dashboard`.
- [x] `bun run lint`, `bun run check`, `bun run build` pass; smoke test dev (200 + favicon).
