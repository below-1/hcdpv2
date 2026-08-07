# UI-SPEC — Spesifikasi Frontend Aplikasi Penilaian ASN (hcdpv2)

Dokumen spesifikasi **frontend** (living document): rute, layar, komponen, dan desain.
Persyaratan belum lengkap dan dapat berubah kapan saja; setiap perubahan dicatat di **Changelog**.
Spesifikasi **domain** (tujuan, keputusan, model data, alur) berada di `knowledges/SPEC.md` —
dokumen ini **mereferensikan** SPEC.md, tidak menduplikasi definisi.

## Legenda status

- `[KEPUTUSAN]` — sudah disepakati, mengikat sampai direvisi.
- `[USULAN]` — usulan kerja; perlu konfirmasi.
- `[TBD]` — belum diputuskan, akan ditentukan kemudian.

## Referensi (single source di SPEC.md)

| Konsep | Lokasi di SPEC.md |
|---|---|
| Glosarium (istilah) | SPEC §2 |
| Peran pengguna | SPEC §4 |
| Matriks peran × aksi | SPEC §7 |
| Model data (entitas & field) | SPEC §5 |
| Alur logika (impor, standar, sesi) | SPEC §6 |
| Status sesi / penugasan | SPEC §5.9 / §5.10 |
| Milestones (master) | SPEC §8 |

---

## Changelog

| Tanggal | Perubahan |
|---|---|
| 2026-08-06 | Inisialisasi UI-SPEC. Dipisah dari SPEC domain: rute, layar, komponen & desain. Detail penuh untuk 4 layar kompleks (form standar, menilai, impor ASN, finalisasi); sisanya kerangka. |
| 2026-08-07 | Sinkronisasi dgn keputusan penilaian SPEC #27–#30: skala Bidang 4 level, label hasil (bukan status pemenuhan), skala diklat & syarat tetap, skor kelompok per blok. |
| 2026-08-07 | Sinkronisasi dgn SPEC #31–#32 & terminologi (Dimensi/Item Penilaian, skor dimensi): `nilaiStandard` = data runtime (U2.4/U2.7, disalin ke versi standar); `levelWajib` 4 level; diklat/syarat + `something wrong` & alasan; standard kosong (diklat `empty`, syarat auto terendah); blokir penugasan ASN tanpa standar aktif; auto-create jabatan + rute review; re-import pakai snapshot lama; simpan draf eksplisit; placeholder predikat akhir; role `asn` → `/hasil` + Profil Saya. |

---

## U1. Shell & Sitemap

### U1.1 Layout shell

- **Sidebar**: navigasi utama, label Bahasa Indonesia, kelompok item sesuai peran.
- **Topbar**: judul halaman, role switcher (dev, kanan atas).
- **Konten**: area utama scroll, padding konsisten, gunakan token semantik (U3.1).

### U1.2 Sitemap

| Rute | Halaman | Akses | Detail |
|---|---|---|---|
| `/` | Dashboard | admin, penilai | U2.1 |
| `/asn` | Daftar ASN (+ impor) | admin | U2.2 |
| `/asn/[id]` | Detail ASN | admin, asn (dirinya) | U2.3 |
| `/kelompok` | Daftar Kelompok Jabatan | admin | U2.4 |
| `/jabatan` | Daftar jabatan (tandai auto-create) | admin | U2.5 |
| `/jabatan/[id]` | Detail jabatan + versi standar | admin | U2.5 |
| `/jabatan/auto` | Review jabatan auto-create hasil impor | admin | U2.5 |
| `/standar` | Daftar standar | admin | U2.6 |
| `/standar/[id]` | Detail versi standar (baca) | admin, penilai | U2.6 |
| `/standar/new` | Buat/edit versi standar | admin | U2.7 |
| `/sesi` | Daftar sesi | admin, penilai | U2.8 |
| `/sesi/new` | Buat sesi | admin | U2.8 |
| `/sesi/[id]` | Detail sesi: penugasan, progres | admin, penilai | U2.9 |
| `/sesi/[id]/nilai` | Halaman menilai | penilai | U2.10 |
| `/sesi/[id]/finalisasi` | Finalisasi hasil | admin | U2.11 |
| `/hasil` | Hasil milik saya (ASN) | asn | U2.12 |

`[TBD]` Sitemap final & penempatan halaman hasil per-ASN.

---

## U2. Layar

### U2.1 Dashboard (`/`)

- **Tujuan**: ringkasan keadaan sesi & data.
- **Akses**: admin, penilai.
- **Layout**: grid kartu statistik (`StatCard`) + daftar sesi terbaru (`DataTable`).
- **Konten**:
  - Statistik: jumlah ASN, sesi aktif, penugasan disubmit, sesi menunggu finalisasi.
  - Tabel sesi terbaru: nama, periode, status (`StatusBadge`), progres.
- **State**: empty (belum ada sesi → EmptyState + CTA buat sesi), loading (skeleton).
- **Terkait**: SPEC §5.9.

### U2.2 Daftar ASN (`/asn`)

- **Tujuan**: melihat dan mencari ASN; titik masuk **impor ASN**.
- **Akses**: admin.
- **Layout**: `PageHeader` (judul + tombol "Impor ASN") + `DataTable`.
- **Konten tabel**: NIP, nama, jabatan, pangkat/golongan, unit, kategori Nilai SKP.
- **Filter/pencarian**: teks (nama/NIP), filter jabatan.
- **Impor ASN** (kompleks, di sini atau modal): lihat U2.13.
- **State**: empty (belum impor → EmptyState + CTA impor), loading, error kolom file.
- **Terkait**: SPEC §6.1, §5.7.

### U2.3 Detail ASN (`/asn/[id]`)

- **Tujuan**: profil lengkap + riwayat jabatan + hasil.
- **Akses**: admin; asn hanya untuk dirinya.
- **Layout**: header identitas (nama, NIP, jabatan) + tabs:
  - **Profil**: pangkat, golongan, jenis jabatan, pendidikan terakhir, bidang keilmuan, unit, diklat (per jenis), pengalaman, kategori Nilai SKP, predikat kinerja.
  - **Riwayat**: riwayat perpindahan jabatan (`DataTable`).
  - **Hasil**: hasil sesi yang sudah difinalisasi (lihat U2.12).
- **State**: not-found (ASN tidak ada), empty riwayat/hasil.
- **Terkait**: SPEC §5.7.

### U2.4 Daftar Kelompok Jabatan (`/kelompok`)

- **Tujuan**: mengelola kelompok jabatan + set default kompetensi Manajerial & 360.
- **Akses**: admin.
- **Layout**: `PageHeader` + `DataTable` + form drawer/modal.
- **Konten**: nama kelompok, daftar kompetensi manajerial & 360 (default), jumlah jabatan terkait.
- **Interaksi**: tambah/edit nama; edit set default per **dua seksi terpisah** (Manajerial dan 360) — tiap seksi memilih dari master kompetensi kategori terkait **beserta `nilaiStandard` per kompetensi** (skala 1–5, desimal); kategori ditetapkan per seksi (bukan dropdown per baris). Input satu-per-satu; **wajib terisi** sebelum kelompok dapat dipakai sebagai default standar. Nilai default ini **disalin** ke versi standar saat dibuat — perubahan setelahnya tidak memengaruhi standar yang sudah dibuat (SPEC §5.1.1, #31).
- **State**: empty, loading.
- **Terkait**: SPEC §5.1.

### U2.5 Daftar & Detail Jabatan (`/jabatan`, `/jabatan/[id]`)

- **Tujuan**: kelola jabatan; lihat versi standar milik jabatan.
- **Akses**: admin.
- **Daftar**: kode, nama, kelompok jabatan, jumlah standar; CTA "Buat Standar". Jabatan hasil **auto-create impor** (SPEC #32g) ditandai badge khusus.
- **Detail**: info jabatan + daftar versi standar (versi, status aktif, tanggal) → link ke `/standar/[id]`.
- **Review auto-create** (`/jabatan/auto`): daftar jabatan yang dibuat otomatis saat impor (belum punya standar, belum dikonfirmasi admin); aksi konfirmasi/ubah kelompok jabatan; banner dari `/asn` mengarah ke sini.
- **Interaksi**: aktivasi versi (konfirmasi `ConfirmDialog`).
- **State**: empty, loading.
- **Terkait**: SPEC §5.2, §6.3–6.4.

### U2.6 Daftar & Detail Standar (`/standar`, `/standar/[id]`)

- **Tujuan**: melihat standar per jabatan (indikasi versi aktif); detail baca versi.
- **Akses**: daftar admin; detail admin & penilai (baca).
- **Daftar**: jabatan, versi aktif, tanggal; CTA "Buat Standar".
- **Detail baca**: tampil blok Bidang, Diklat Kompetensi, Syarat Jabatan, Manajerial (default vs override), 360 (default vs override), ikhtisar/urusan.
- **State**: empty, loading.
- **Terkait**: SPEC §5.3–5.6.

### U2.7 Form Standar (`/standar/new`) — KOMPLEKS

- **Tujuan**: buat/edit **versi standar** untuk satu jabatan.
- **Akses**: admin.
- **Layout**: `PageHeader` (judul + tombol "Simpan Draf" / "Aktivasi") + form bertab (per blok).
- **Pemilihan jabatan**: dropdown (wajib saat baru; tersembunyi saat edit).
- **Blok Profil**: ikhtisar/tugas (textarea), urusan pemerintah (input). `[TBD]` lokasi field (SPEC §5.3).
- **Blok Bidang**: 8 baris — tiap baris: nama kompetensi (read-only) + `levelWajib` (dropdown 4 level: `KURANG`/`CUKUP`/`BAIK`/`BAIK SEKALI`).
- **Blok Diklat Kompetensi** (3 baris: teknis/manajerial/fungsional):
  - `modeKonten`: toggle **daftar** / **deskripsi**.
  - daftar → input multi-value (chips + tambah); deskripsi → textarea.
  - `kepentingan`: dropdown Penting/Mutlak (admin-only, wajib; tidak memengaruhi penilaian, SPEC #32c).
- **Blok Syarat Jabatan** (5 baris): pengalaman, pangkat, jenjang pendidikan minimal, bidang ilmu, predikat SKP — masing-masing input nilai + `kepentingan` (`[TBD]` item mana; admin-only, wajib).
- **Blok Manajerial** (tab) & **Blok 360** (tab, terpisah):
  - Default: tampil set dari kelompok jabatan (read-only), **termasuk `nilaiStandard` per kompetensi** (disalin dari kelompok saat versi dibuat), difilter per kategori.
  - Bila default kelompok belum terisi → **warning** per baris/blok.
  - Toggle **override** → izinkan edit daftar kompetensi **beserta `nilaiStandard` per kompetensi** (skala 1–5, desimal, input slider) untuk jabatan ini.
- **Versi**: saat baru, salin dari versi aktif sebagai titik awal (`[USULAN]`).
- **Interaksi**: validasi per blok sebelum simpan; "Aktivasi" → `ConfirmDialog` (versi lain otomatis non-aktif).
- **State**: draf tersimpan (indikator), error validasi per field, loading simpan.
- **Terkait**: SPEC §5.3–5.6, §6.4.

### U2.8 Daftar & Buat Sesi (`/sesi`, `/sesi/new`)

- **Tujuan**: kelola sesi penilaian.
- **Akses**: daftar admin & penilai; buat admin.
- **Daftar**: nama, periode, status (`StatusBadge`), progres penugasan.
- **Buat**: nama, periode, status awal `draft`; CTA lanjut ke penugasan.
- **State**: empty, loading.
- **Terkait**: SPEC §5.9.

### U2.9 Detail Sesi (`/sesi/[id]`)

- **Tujuan**: atur penugasan, pantau progres.
- **Akses**: admin; penilai (read-only progres).
- **Layout**: header sesi (nama, status) + tabs **Penugasan** / **Ringkasan**.
- **Penugasan**:
  - Tambah penugasan: pilih ASN + pilih penilai (1:1) → buat snapshot standar otomatis.
  - **ASN tanpa standar aktif diblokir** saat penugasan — tampil alasan + tautan ke jabatan/standar (SPEC #32h).
  - Tabel: ASN, penilai, status penugasan (`belum` / `disubmit`), progres blok.
  - Aksi: hapus penugasan (selama belum disubmit), ganti penilai.
  - Impor ulang di tengah sesi: penugasan yang ada **tetap memakai snapshot lama**; hanya penugasan baru yang mengikuti jabatan terbaru.
- **Aksi sesi**: set aktif / set draft; jika semua disubmit → status `menunggu_finalisasi`, tampil CTA "Finalisasi".
- **State**: empty (belum ada penugasan → EmptyState + CTA), loading.
- **Terkait**: SPEC §5.10, §6.5.

### U2.10 Halaman Menilai (`/sesi/[id]/nilai`) — KOMPLEKS

- **Tujuan**: penilai menilai ASN yang ditugaskan padanya.
- **Akses**: penilai (hanya tugasan miliknya).
- **Layout**: daftar ASN yang ditugaskan (sidebar/list) + **form penilaian per ASN** (utama). Indikator progres per ASN.
- **Form per ASN** — 5 blok:
  1. **Bidang** (8 baris): nama kompetensi, level wajib (dari snapshot, tampil sebagai referensi), `RatingScale` label 4 level (`KURANG/CUKUP/BAIK/BAIK SEKALI`), label otomatis (`Diatas Standar`/`Sesuai Standar`/`Dibawah Standar -1/-2/-3` — badge warna; dapat disesuaikan penilai). Saat label disesuaikan **bertentangan** dgn level input → **hint UI** (peringatan non-blokir). Opsi `something wrong` + field **alasan** per item.
  2. **Manajerial** (8 baris): `RatingScale` numerik via **slider** 1–5 (desimal diperbolehkan). Label otomatis vs `nilaiStandard` dapat **di-override** penilai (+ hint bila bertentangan); opsi `something wrong` + alasan.
  3. **360** (8 baris): sama dgn Manajerial (slider 1–5, override label, `something wrong` + alasan). Blok diberi **label/seksi yang membedakan** dari Manajerial agar tidak tertukar (instrumen berbeda, SPEC #32b).
  4. **Diklat Kompetensi** (3 baris): tampilkan syarat (daftar/deskripsi) + data diklat ASN + `skalaNilai` (`Sesuai`/`Relevan`/`Tidak Sesuai`/`something wrong`; `something wrong` → 1). Syarat kosong utk suatu jenis → baris tampil "syarat kosong" (`empty` → 0), **dikecualikan** dari wajib-submit. Field alasan utk `something wrong`.
  5. **Syarat Jabatan** (5 baris): tampilkan syarat + data ASN terkait + `skalaNilai` per item:
     - `pengalaman` & `bidangIlmu`: manual, `Sesuai`/`Relevan`/`Tidak Sesuai`.
     - `pangkat` & `jenjangPendidikan`: auto (bandingkan data ASN vs syarat) + **override** — `Lebih Tinggi`/`Sesuai`/`Lebih Rendah`.
     - `predikatSKP`: auto penuh tanpa override — `Diatas Standar`/`Sesuai Standar`/`Dibawah Standar` (membandingkan `kategoriNilaiSKP` ASN vs nilai standar).
     - `something wrong` + alasan utk semua item.
     - Syarat kosong utk item → **auto nilai terendah**, tampil sebagai "no requirement" (bukan wajib diisi penilai).
  6. Catatan opsional per item diklat & syarat.
- **Interaksi**:
  - **Tombol "Simpan Draf" eksplisit** + indikator dirty (autosave tidak dipakai) — belum final.
  - **Submit** → `ConfirmDialog`; setelah submit tidak bisa diubah kecuali admin membuka kembali; saat dibuka kembali **hanya label yang dapat diedit** (nilai input mentah terkunci).
  - Validasi: semua item wajib terisi sebelum submit, kecuali yang dikecualikan (diklat `empty`, syarat tanpa syarat).
- **State**: empty (tidak ada tugasan → EmptyState), loading, per-ASN belum/selesai.
- **Terkait**: SPEC §5.10–5.12, §6.5.

### U2.11 Finalisasi (`/sesi/[id]/finalisasi`) — KOMPLEKS

- **Tujuan**: admin menutup sesi agar hasil terlihat ASN.
- **Akses**: admin; hanya saat status `menunggu_finalisasi`.
- **Layout**: ringkasan sesi + tabel ringkasan hasil per ASN (status tiap blok) + aksi finalisasi.
- **Konten**: per ASN — ringkasan label bidang, **skor dimensi** Manajerial dan 360 (jumlah `nilaiKonversi` per kompetensi, kartu terpisah), skor dimensi diklat & syarat.
- **Aksi**: "Finalisasi Sesi" → `ConfirmDialog` → status `selesai`; ASN dapat melihat hasil.
- **Placeholder**: predikat akhir (gabungan antar-dimensi) belum ada — tampil "predikat akhir menyusul".
- **State**: empty (belum semua disubmit → info), loading.
- **Terkait**: SPEC §5.9, §6.5.

### U2.12 Hasil (`/hasil`)

- **Tujuan**: ASN melihat hasil penilaian dirinya (sesi difinalisasi).
- **Akses**: asn.
- **Layout**: daftar sesi miliknya (status) → detail hasil per sesi.
- **Detail**: ringkasan tiap blok (bidang + status, manajerial, 360, diklat, syarat) + skor dimensi per blok; placeholder "predikat akhir menyusul".
- `[TBD]` Rincian per kompetensi atau hanya ringkasan.
- **State**: empty (belum ada hasil), loading.
- **Terkait**: SPEC §6.6.

### U2.13 Impor ASN (bagian dari `/asn`) — KOMPLEKS

- **Tujuan**: upload TSV/CSV profil ASN (tanpa blok nilai).
- **Layout**: `ImportDropzone` + panel hasil.
- **Alur**:
  1. Pilih file TSV/CSV (`[TBD]` format kolom, SPEC §9). Termasuk diklat terstruktur per jenis (teknis/manajerial/fungsional).
  2. Parsing & validasi → **pratinjau**: jumlah baris, error per baris (NIP kosong/duplikat). Jabatan tak dikenal → **auto-create** + flag review (bukan error baris, SPEC #32g).
  3. Konfirmasi impor → proses upsert per NIP; tulis riwayat jabatan bila berubah.
  4. **Ringkasan hasil**: baru / diperbarui / gagal (`StatusBadge`/warna), buat `ImportBatch` (status `berhasil`/`sebagian`/`gagal`); banner menautkan ke review jabatan auto-create (`/jabatan/auto`).
- **State**: idle, memilih file, parsing, error file, pratinjau, selesai.
- **Terkait**: SPEC §5.7–5.8, §6.1.

### U2.14 Role Switcher (dev)

- **Tujuan**: berpindah peran (admin/penilai/asn) tanpa login.
- **Lokasi**: topbar kanan.
- **Interaksi**: dropdown peran; navigasi menyesuaikan. Role `asn` hanya melihat `/hasil` + "Profil Saya" (→ `/asn/[id]`); navigasi lainnya disembunyikan sesuai matriks peran (SPEC §7).
- **Terkait**: SPEC §6.7.

---

## U3. Komponen & Desain

### U3.1 Token desain

Satu sumber kebenaran: `apps/web/src/css/quasar.variables.scss` (port dari `knowledges/layout.css`,
sudah dihapus — keputusan 2026-08-07: beralih dari Tailwind `@theme` ke variabel SCSS Quasar).
Ramp warna: `gold` (brand primer), `ink` (aksen/hitam hangat), `stone` (netral default).

Semantik Quasar:
- **Brand:** `$primary` = gold, `$accent`/`$dark` = ink; util `bg-primary`, `text-primary`, `text-grey-*`.
- **Permukaan/teks/border:** `$background`, `$card`, `$separator`; pakai `bg-white`/`bg-grey-3`,
  `text-grey-8`, `separator` (QSeparator) sesuai konteks.
- **Radius & bayangan kartu:** `--q-card-radius`, `--q-shadow-2`.
- **Dark mode:** plugin Quasar `Dark` (kelas `.body--dark` pada `<body>`); varian `dark` tersedia.
- **Status (sukses/peringatan/danger):** warna Quasar `positive` / `warning` / `negative`.

### U3.2 Komponen reuse

| Komponen | Fungsi | Catatan |
|---|---|---|
| `LayoutShell` | sidebar + topbar | nav per peran, role switcher |
| `DataTable` | tabel + pencarian/sort/paginasi | |
| `StatusBadge` | badge status sesi/penugasan | hijau/amber/merah sesuai status |
| `PageHeader` | judul halaman + aksi utama | |
| `EmptyState` | kondisi kosong | + CTA bila ada |
| `FormField` | label + input konsisten | validasi inline |
| `ImportDropzone` | seret/unggah TSV/CSV | U2.13 |
| `Modal` / `ConfirmDialog` | konfirmasi destruktif | aktivasi standar, submit, finalisasi |
| `StatCard` | kartu statistik dashboard | |
| `RatingScale` | input skala, varian sesuai dimensi | bidang: label 4 level (`KURANG/CUKUP/BAIK/BAIK SEKALI`); manajerial/360: slider 1–5 desimal; diklat: `Sesuai`/`Relevan`/`Tidak Sesuai`/`something wrong`; syarat: set label per item; semua varian + opsi `something wrong` (field alasan) |

`[TBD]` Perpustakaan komponen penuh setelah tahap implementasi.

**Pemetaan ke widget Quasar (stack 005: Vue 3 + Quasar 2):**

| Komponen konseptual | Widget Quasar |
|---|---|
| `LayoutShell` | `QLayout` + `QDrawer` + `QHeader` + `QPageContainer` |
| `DataTable` | `QTable` + `QSearch` (filter/sort/paginasi bawaan) |
| `StatusBadge` | `QBadge` (warna `positive`/`warning`/`negative`/`primary`) |
| `PageHeader` | `QPage` + judul + `QBtn` (aksi utama) |
| `EmptyState` | komponen `EmptyState.vue` (ikon `QIcon` + CTA `QBtn`) |
| `FormField` | `QInput`/`QSelect` + `QField` (label, `error`, hint inline) |
| `ImportDropzone` | `QFilePicker` / `QInput` type file + panel pratinjau |
| `Modal` / `ConfirmDialog` | `QDialog` (`persistent`, tombol konfirmasi) |
| `StatCard` | `QCard` + `QStatistic` (atau layout manual) |
| `RatingScale` | `QBtnToggle` (bidang 4 level) / `QSlider` 1–5 desimal (manajerial/360) / `QOptionGroup` (diklat & syarat) |

---

## U4. Pola State UI

- **Loading**: skeleton pada tabel/kartu; tombol simpan disabled + spinner.
- **Empty**: `EmptyState` + CTA relevan (impor ASN, buat sesi, buat standar).
- **Error**: pesan inline di `FormField`; banner untuk error global (mis. parsing file).
- **Disabled**: kontrol non-aktif saat peran tidak berhak / status tak mengizinkan.
- **Konfirmasi destruktif**: `ConfirmDialog` untuk aktivasi standar, submit penilaian, finalisasi, hapus penugasan.
- **Status visual**: `StatusBadge` konsisten untuk status sesi (`draft`/`aktif`/`menunggu_finalisasi`/`selesai`) dan penugasan (`belum`/`disubmit`).

---

## U5. Milestones (UI)

Urutan bangun UI mengikuti master di **SPEC §8**. Peta UI per milestone:

1. Shell & role switcher → U1, U2.14.
2. Kelompok/Jabatan/Standar → U2.4–U2.7.
3. Impor & daftar ASN → U2.2–U2.3, U2.13.
4. Sesi & penugasan → U2.8–U2.9.
5. Menilai → U2.10.
6. Finalisasi & hasil → U2.11–U2.12, U2.1.
7. Polish → U3, U4.

---

## U6. Daftar TBD (UI)

- Struktur **form menilai** per blok (5 blok) — detail layout final.
- **Detail tampilan hasil** untuk ASN: rincian per kompetensi atau hanya ringkasan.
- Mekanisme **override** blok manajerial/360 pada form standar (UX).
- Form impor: penanganan kolom tidak dikenal & baris error.
- Penempatan halaman hasil per-ASN dalam sitemap.
