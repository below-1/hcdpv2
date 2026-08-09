# 030 — Mobile Layout Improvements

> **Status:** ✅ Done

## Problem

Layout sebagian besar halaman didesain untuk desktop; di layar sempit (<640px) muncul masalah:
dialog `min-width` tetap meluber, header judul + tombol berdesakan, kontrol rekap tidak muat,
sticky header penilaian terlalu padat, dan tabel agregasi tidak bisa digulir horizontal.

## Scope

Perbaikan layout mobile di seluruh web app. **Tidak menyentuh** `<q-table>` dan ag-grid
(tabel sengaja dikecualikan).

## Implemented Scope

- `css/app.scss` — utilitas baru (dipakai lintas halaman):
  - `.q-page > .row.items-center.justify-between` — page header wrap + gap (judul & aksi
    bertumpuk rapi di mobile, tetap satu baris di desktop).
  - `.dialog-card` / `.dialog-card--lg` — kartu dialog responsif (`min-width:0; width:100%`
    + `max-width` 420px/680px), menggantikan `min-width` tetap yang meluber di ponsel.
  - `.nav-row` — baris navigasi prev/next (wrap + gap).
  - `.table-scroll` — wrapper scroll horizontal utk tabel markup lebar.
- Dialog `min-width` tetap → kelas responsif:
  - `pages/KelompokJabatanPage.vue`, `pages/JabatanListPage.vue`, `pages/SesiDetailPage.vue`
    → `dialog-card`; `components/admin/DefaultKompetensiEditor.vue` → `dialog-card--lg`;
    `components/penilaian/PenilaianSubmitDialog.vue` → `dialog-card`.
- `pages/SesiRekapPage.vue` — baris kontrol header responsif: wrap + gap; input pencarian
  full-width di bawah `sm` (media query scoped); tombol aksi ikut wrap.
- `pages/penilai/PenilaianDetailPage.vue` — 7 baris nav prev/next pakai `.nav-row`;
  `q-markup-table` agregasi dibungkus `.table-scroll`.
- `components/penilaian/PenilaianHeaderBar.vue` — sticky header ringkas di mobile:
  chip NIP, blok "Skor Rata-Rata", dan baris jabatan disembunyikan di bawah `sm`;
  label tombol "Submit Penilaian" dipersingkat jadi "Submit" di mobile.
- `layouts/MainLayout.vue` — badge health API disembunyikan di bawah `sm` (info dev,
  mengosongkan ruang toolbar mobile).
- `components/admin/StandarBlockForm.vue` & `KategoriDefaultList.vue` — padding toggle
  dikecilkan agar muat di ≤360px.
- `pages/AsnDetailPage.vue` & `pages/ProfilSayaPage.vue` — label tab dipersingkat
  ("Riwayat", "Hasil") agar semua tab terlihat tanpa scroll; header card ProfilSaya
  pakai `wrap` (nama + chip bertumpuk di mobile).

## Definition of Done

- [x] Tidak ada dialog yang meluber di viewport ponsel.
- [x] Header halaman bertumpuk rapi (bukan berdesakan) di mobile.
- [x] Kontrol rekap, nav penilaian, dan tabel agregasi dapat dipakai di layar sempit.
- [x] `bun run lint` & `bun run check` pass.
