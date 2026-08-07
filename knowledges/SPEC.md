# SPEC — Aplikasi Penilaian ASN (hcdpv2)

Dokumen spesifikasi **domain** (living document): tujuan, keputusan, model data, dan alur logika.
Persyaratan belum lengkap dan dapat berubah kapan saja; setiap perubahan dicatat di **Changelog**.
Spesifikasi **frontend** (rute, layar, komponen, desain) terpisah di `knowledges/UI-SPEC.md`.

> Referensi data:
> - Standar jabatan: `knowledges/standards-example.tsv`
> - Bentuk data ASN & hasil penilaian (referensi): `knowledges/data-asn.xlsx`

## Legenda status

- `[KEPUTUSAN]` — sudah disepakati, mengikat sampai direvisi.
- `[USULAN]` — usulan kerja; perlu konfirmasi.
- `[TBD]` — belum diputuskan, akan ditentukan kemudian.

---

## Changelog

| Tanggal | Perubahan |
|---|---|
| 2026-08-06 | Inisialisasi spesifikasi. Keputusan awal: impor data ASN, standar dibangun in-app, penilaian di-app oleh penilai, finalisasi oleh admin, tanpa auth (MVP), UI Bahasa Indonesia. |
| 2026-08-06 | Klarifikasi: Excel hanya referensi pengembangan (alat dev), impor runtime hanya master data ASN (TSV/CSV), nilai tidak pernah diimpor. |
| 2026-08-06 | Alat dev untuk baca Excel: pilih `read-excel-file` (lebih baru & ringan) menggantikan `exceljs`. |
| 2026-08-06 | Berdasarkan `data-asn.xlsx`: impor = profil lengkap tanpa blok nilai; penilaian 3 blok (Bidang, Manajerial, 360); 1 ASN:1 penilai; `Kategori Nilai SKP` & `Predikat Kinerja` = field ASN (diimpor) dan dibandingkan dgn predikat target; Jenis/Kelompok Jabatan disatukan. |
| 2026-08-06 | Set kompetensi Manajerial & 360 default per **Kelompok Jabatan**, dapat di-override per jabatan (versi standar). |
| 2026-08-06 | Standar memuat blok **Diklat Kompetensi** (teknis/manajerial/fungsional) & **Syarat Jabatan** (pengalaman, pangkat, jenjang pendidikan minimal, bidang ilmu, predikat SKP) — reorganisasi field standar, bukan data baru. Penilaian diklat & syarat **berskala** (bukan ya/tidak). ASN menyimpan diklat **terstruktur per jenis**. 360 dinilai 1 rater (penilai), instrumen berbeda dari manajerial. |
| 2026-08-06 | **Pisah spesifikasi**: dokumen ini menjadi SPEC domain (tujuan, keputusan, model data, alur); rute, layar, komponen & desain pindah ke `knowledges/UI-SPEC.md`. Matriks peran, glosarium & milestones tetap single source di sini. |
| 2026-08-07 | **Skor numerik per dimensi**: hasil tiap dimensi penilaian (Bidang, Manajerial, 360, Diklat, Syarat Jabatan) dikonversi per item ke nilai numerik lalu **dijumlahkan per dimensi**; tabel konversi contoh per dimensi disimpan di `knowledges/scoring-examples/`. Formula gabungan antar-dimensi → predikat akhir tetap `[TBD]`. |
| 2026-08-07 | **Pola dua langkah (Manajerial & 360)**: bandingkan `nilai ASN` (1–5) vs `nilaiStandard` → **label** (`Diatas Standar` / `Sesuai Standar` / `Dibawah Standar`), lalu **label → angka** (`Diatas→4`, `Sesuai→3`, `Dibawah→1`). `something wrong` = status validitas → `0` (bukan hasil perbandingan). Penilai dapat **meng-override label**; ketiganya (nilai ASN, label final, angka) **disimpan**. `nilaiStandard` per kompetensi di Standar. |
| 2026-08-07 | **Pola Bidang**: bandingkan `nilai ASN` vs `levelWajib` memakai **skala level 4 tingkat** (`KURANG < CUKUP < BAIK < BAIK SEKALI`) → **label** `Diatas Standar` / `Sesuai Standar` / `Dibawah Standar -1/-2/-3` (tier asimetris; di atas satu label), lalu **label → angka** (`Diatas→3`, `Sesuai→2.5`, `Dibawah -1→2`, `-2→1.5`, `-3→1`, `something wrong→0`). Otomatis dahulu, penilai **menyesuaikan label**; `statusPemenuhan` & `levelObservasi` **ditiadakan** (disatukan ke `label` + `nilaiKonversi`). |
| 2026-08-07 | **Pola Diklat**: perbandingan **manual oleh penilai** (daftar diklat ASN vs syarat standard per jenis, **subjektif**) → satu label per jenis; angka diturunkan dari label. Label `Sesuai`/`Relevan`/`Tidak Sesuai` → `4/3/1`; `something wrong` ikut **else → 1** (tanpa cabang validitas); standard kosong utk suatu jenis → label `empty` → `0` (turunan standar, bukan pilihan penilai). Tidak ada perhitungan otomatis & tanpa override. |
| 2026-08-07 | **Pola Syarat Jabatan**: 5 item dgn **bobot berbeda** (max skor dimensi 130). Pengalaman & Bidang Ilmu = **manual** (semantik, tanpa override): `Sesuai`/`Relevan`/`Tidak Sesuai` → `25/15/5`. Pangkat & Jenjang Pendidikan = **auto + override**: `Lebih Tinggi`/`Sesuai`/`Lebih Rendah` → `30/20/10` & `20/15/10`. Predikat SKP = **auto penuh tanpa override**: `Diatas`/`Sesuai`/`Dibawah Standar` → `30/20/10`. `something wrong` **ikut else → nilai terendah**; standard kosong **ikut else** (bukan 0). |
| 2026-08-07 | **Skema nilai standard**: `KelompokKompetensi` (5.1.1) resmi memuat `nilaiStandard` (default per kelompok); master kompetensi Manajerial & 360 **terpisah** (baris per kategori, daftar saat ini identik, dapat berevolusi mandiri). Nilai aktual `levelWajib` & `nilaiStandard` = **data runtime** (diisi admin per jabatan), bukan TBD spec. |
| 2026-08-07 | **Klarifikasi lanjutan**: skala Manajerial/360 **desimal** diperbolehkan (1–5); perbedaan instrumen Manajerial vs 360 ditetapkan (manajerial = perilaku langsung, 360 = persepsi sekitar, 1 rater utk MVP); **Tingkat Kepentingan tidak memengaruhi penilaian** sekarang (disimpan utk nanti); istilah disatukan (**"Manajerial"** & **"Kelompok Jabatan"**); `kualifikasiPendidikan` **dihapus** (duplikat `pendidikanTerakhir` + `bidangKeilmuan`); `urusanPemerintah` & `ikhtisar` **di Standar**; matching ASN↔jabatan = normalisasi + cocok persis + **auto-create jabatan**; ASN tanpa standar aktif **diblokir saat penugasan**. |
| 2026-08-07 | Sinkronisasi dokumen (perbaikan inkonsistensi): keputusan #8/#9 & glosarium (hasil Bidang, skala diklat/syarat), §5.11 `skor` bidang (level observasi → nilai ASN), §5.12.2 (tambah `something wrong`), §6.1 (hapus `kualifikasiPendidikan`, sejajarkan dgn §5.7), §6.2, §6.5 (blokir penugasan #32h), §7 (menilai/submit = penilai). |
| 2026-08-07 | **Terminologi domain disatukan**: 5 kelompok penghasil skor disebut **Dimensi Penilaian** (Bidang, Manajerial, 360, Diklat Kompetensi, Syarat Jabatan); butir yang dinilai per dimensi disebut **Item Penilaian**; "skor kelompok" → **skor dimensi** (anchor §5.0). `kategori` tetap khusus untuk master Kompetensi (`bidang`/`manajerial`/`360`). UI (blok) & DB tidak ikut diubah. |
| 2026-08-07 | **Urutan `kategoriNilaiSKP` ditetapkan** (`Kurang` < `Cukup` < `Baik` < `Sangat Baik`) utk perbandingan auto item `predikatSKP` (keputusan #30); nilai standar `predikatSKP` = data runtime. |

---

## 1. Tujuan & Ruang Lingkup

Aplikasi untuk mengelola penilaian ASN (Aparatur Sipil Negara) di sebuah instansi:

1. Mengelola data ASN dan jabatan (bersumber dari sistem lain via impor berkala/on-demand).
2. Mengelola **standar jabatan** (profil kompetensi) per jabatan, dengan versi dan satu versi aktif.
3. Menyelenggarakan **sesi penilaian**: admin membentuk sesi, menugaskan ASN, penilai menilai
   di dalam aplikasi, admin memfinalisasi, ASN melihat hasilnya.

Detail layar, navigasi, komponen & desain UI dijelaskan di `knowledges/UI-SPEC.md`.

### Batasan MVP

- Tanpa autentikasi — memakai **role switcher** khusus dev. `[KEPUTUSAN]`
- Output hanya di layar (belum ada ekspor/PDF). `[KEPUTUSAN]`
- Tidak ada CRUD untuk data ASN — hanya impor + tampil + riwayat. `[KEPUTUSAN]`
- Struktur organisasi datar (tanpa unit/eselon). `[KEPUTUSAN]`

---

## 2. Glosarium

| Istilah | Definisi |
|---|---|
| ASN | Pegawai negeri sipil yang dinilai. Diidentifikasi unik lewat **NIP**. |
| Jabatan | Posisi/jabatan. Setiap ASN memiliki satu jabatan (dari impor terakhir). |
| Kelompok Jabatan | Gabungan jenis/kelompok jabatan (mis. `Pelaksana`, `Ahli Muda`). Penyedia set default kompetensi Manajerial & 360. `[KEPUTUSAN]` |
| Standar | Profil kompetensi sebuah jabatan: **dimensi Bidang** (8, level wajib), **Manajerial** & **360** (default kelompok / override), **Diklat Kompetensi**, dan **Syarat Jabatan**. Ber-versi, **satu aktif** per jabatan. |
| Kompetensi | Butir kemampuan yang dinilai, ber-kategori `bidang` / `manajerial` / `360`. `kategori` hanya dipakai utk master Kompetensi — bukan sinonim dimensi. |
| Dimensi Penilaian | Salah satu dari **5 kelompok penilaian** yang menghasilkan skor tersendiri dan diagregasikan ke predikat akhir: `Bidang`, `Manajerial`, `360`, `Diklat Kompetensi`, `Syarat Jabatan`. Tiap dimensi berisi **Item Penilaian**; skor dimensi = jumlah nilai konversi seluruh item-nya. `[KEPUTUSAN]` |
| Item Penilaian | Butir yang dinilai di dalam sebuah dimensi: 8 kompetensi (Bidang/Manajerial/360), 3 jenis (Diklat), 5 item (Syarat). Tiap item → label → nilai konversi. `[KEPUTUSAN]` |
| Diklat Kompetensi | Dimensi penilaian utk tiap jenis diklat (`teknis` / `manajerial` / `fungsional`); tiap jenis berupa **daftar** diklat ATAU **deskripsi** kebutuhan, plus tingkat kepentingan. |
| Syarat Jabatan | Dimensi penilaian berisi syarat: Pengalaman Jabatan, Pangkat Minimal, Jenjang Pendidikan Minimal, Bidang Ilmu, Predikat Nilai SKP. |
| Penilaian Diklat/Syarat | Penilaian **dimensi** diklat & syarat memakai output **berskala** (bukan ya/tidak): diklat `Sesuai`/`Relevan`/`Tidak Sesuai`; syarat per-item (keputusan #29/#30). |
| Sesi Penilaian | Satu putaran penilaian untuk sekelompok ASN. |
| Penugasan | Kaitan satu ASN ke dalam sesi (termasuk snapshot standar yang dipakai). |
| Penilai (assessor) | Pengguna yang menilai ASN dalam sesi (1 ASN : 1 penilai). `[KEPUTUSAN]` |
| Finalisasi | Tindakan admin menutup hasil sehingga terlihat ASN. |
| Snapshot standar | Salinan versi standar yang dikunci saat sesi berjalan — perubahan standar setelahnya tidak mengubah hasil sesi. `[KEPUTUSAN]` |

---

## 3. Keputusan Kunci

| # | Keputusan | Status |
|---|---|---|
| 1 | UI dalam **Bahasa Indonesia**. | `[KEPUTUSAN]` |
| 2 | Data ASN (**profil lengkap**) **diimpor** dari sistem lain (**TSV/CSV**), on-demand. | `[KEPUTUSAN]` |
| 3 | ASN **tidak punya CRUD** — hanya impor, tampil, riwayat jabatan. Kunci: NIP. | `[KEPUTUSAN]` |
| 4 | Standar **dibangun in-app** (form/admin), file TSV hanya referensi/seed. | `[KEPUTUSAN]` |
| 5 | Satu standar aktif per jabatan; versi lama disimpan sebagai riwayat. | `[KEPUTUSAN]` |
| 6 | Sesi mengunci **snapshot** versi standar saat penugasan dibuat. | `[KEPUTUSAN]` |
| 7 | Penilaian dilakukan **di dalam aplikasi** oleh penilai (bukan impor nilai). | `[KEPUTUSAN]` |
| 8 | Hasil per kompetensi **bidang** = perbandingan nilai ASN (level `KURANG`/`CUKUP`/`BAIK`/`BAIK SEKALI`) vs `levelWajib` → **label** `Diatas Standar` / `Sesuai Standar` / `Dibawah Standar -1/-2/-3` (pola dua langkah, lihat #28). | `[KEPUTUSAN]` |
| 9 | Blok **diklat & syarat jabatan dinilai dengan output berskala** (bukan ya/tidak): diklat `Sesuai`/`Relevan`/`Tidak Sesuai` (lihat #29); syarat per-item (lihat #30). | `[KEPUTUSAN]` |
| 10 | Penilaian kompetensi dalam **3 dimensi**: `bidang` (per standar), `manajerial` & `360` (default Kelompok Jabatan, override per jabatan) — dari total **5 dimensi penilaian** (diklat & syarat pada #26). | `[KEPUTUSAN]` |
| 11 | Alur hasil: penilai submit → **admin finalisasi** → ASN melihat. | `[KEPUTUSAN]` |
| 12 | Tanpa auth untuk MVP; **role switcher** khusus dev. | `[KEPUTUSAN]` |
| 13 | Output MVP hanya **di layar**. | `[KEPUTUSAN]` |
| 14 | File **Excel hanya untuk pengembangan** (menentukan struktur halaman/tabel). Dipakai lewat `read-excel-file` sebagai alat dev. | `[KEPUTUSAN]` |
| 15 | Impor runtime **hanya master data ASN** (profil lengkap, **tanpa blok nilai**); **nilai tidak pernah diimpor** — diproduksi di dalam aplikasi. | `[KEPUTUSAN]` |
| 16 | Setiap ASN dinilai oleh **tepat satu penilai** (1:1). | `[KEPUTUSAN]` |
| 17 | `Kategori Nilai SKP` & `Predikat Kinerja` adalah **field ASN** (diimpor), bukan hasil komputasi. | `[KEPUTUSAN]` |
| 18 | `Kategori Nilai SKP` ASN **dibandingkan** dgn nilai `predikatSKP` (dimensi Syarat Jabatan) standar. | `[KEPUTUSAN]` |
| 19 | **Jenis/Kelompok Jabatan disatukan** menjadi satu entitas `Kelompok Jabatan`. | `[KEPUTUSAN]` |
| 20 | Set kompetensi **Manajerial & 360 default per Kelompok Jabatan**, dapat **di-override per jabatan** (di versi standar). | `[KEPUTUSAN]` |
| 21 | Blok **Diklat Kompetensi** & **Syarat Jabatan** berada **per jabatan pada versi standar**; merupakan **reorganisasi field standar**, bukan data baru. | `[KEPUTUSAN]` |
| 22 | Tiap jenis diklat standard memakai **daftar diklat ATAU deskripsi** kebutuhan; terpenuhi diputuskan secara **semantik** oleh penilai. | `[KEPUTUSAN]` |
| 23 | **Tingkat Kepentingan** (Penting/Mutlak) dipertahankan pada dimensi diklat & syarat. | `[KEPUTUSAN]` |
| 24 | **360 dinilai 1 rater** — penilai yang ditugaskan; instrumen **berbeda** dari Manajerial (detail `[TBD]`). | `[KEPUTUSAN]` |
| 25 | ASN menyimpan **diklat terstruktur per jenis** (`teknis` / `manajerial` / `fungsional`). | `[KEPUTUSAN]` |
| 26 | Hasil tiap **Dimensi Penilaian** (**Bidang, Manajerial, 360, Diklat, Syarat Jabatan**) dikonversi per item ke **nilai numerik** lalu **dijumlahkan per dimensi** (skor dimensi). Tabel konversi contoh per dimensi di `knowledges/scoring-examples/`. Formula gabungan antar-dimensi → predikat akhir `[TBD]`. | `[KEPUTUSAN]` |
| 27 | Penilaian Manajerial & 360 memakai **pola dua langkah**: (1) bandingkan `nilai ASN` (1–5) vs `nilaiStandard` per kompetensi → **label** `Diatas Standar` / `Sesuai Standar` / `Dibawah Standar`; (2) label → angka (`Diatas→4`, `Sesuai→3`, `Dibawah→1`). `something wrong` = **status validitas** (data tidak sah / tidak dapat dinilai) → `0`, bukan hasil perbandingan. Penilai dapat **meng-override label**; nilai ASN, label final & angka **disimpan**. | `[KEPUTUSAN]` |
| 28 | Penilaian **Bidang** memakai **pola dua langkah** dgn **skala level 4 tingkat** (`KURANG < CUKUP < BAIK < BAIK SEKALI`) untuk nilai ASN & `levelWajib`: (1) bandingkan peringkat → **label** `Diatas Standar` / `Sesuai Standar` / `Dibawah Standar -1/-2/-3` (tier **asimetris**: di atas standard satu label; di bawah dibedakan -1/-2/-3); (2) label → angka (`Diatas→3`, `Sesuai→2.5`, `Dibawah -1→2`, `-2→1.5`, `-3→1`, `something wrong→0`). Penilai dapat **menyesuaikan label** hasil otomatis. `statusPemenuhan` & `levelObservasi` **ditiadakan** — disatukan ke `label` + `nilaiKonversi`. | `[KEPUTUSAN]` |
| 29 | Penilaian **Diklat**: penilai **membandingkan manual** daftar diklat ASN (diimpor) vs syarat standard per jenis (`teknis` / `manajerial` / `fungsional`) dan menetapkan **satu label secara subjektif**; angka diturunkan dari label (`Sesuai`→`4`, `Relevan`→`3`, `Tidak Sesuai`→`1`). Tanpa perhitungan otomatis & tanpa override. `something wrong` **ikut else → `1`** (tanpa cabang validitas terpisah). Standard **kosong** utk suatu jenis → label `empty` → `0` (turunan standar, bukan pilihan penilai). `Tingkat Kepentingan` tidak memengaruhi label per jenis. | `[KEPUTUSAN]` |
| 30 | Penilaian **Syarat Jabatan** (5 item, **bobot berbeda**, max kelompok **130**): Pengalaman & Bidang Ilmu = **manual** (semantik, tanpa override): `Sesuai`/`Relevan`/`Tidak Sesuai` → `25/15/5`. Pangkat & Jenjang Pendidikan = **auto + override** (bandingkan `golonganRuang`/`pendidikanTerakhir` vs syarat): `Lebih Tinggi`/`Sesuai`/`Lebih Rendah` → `30/20/10` & `20/15/10`. Predikat SKP = **auto penuh tanpa override** (bandingkan `kategoriNilaiSKP` vs `predikatSKP`): `Diatas`/`Sesuai`/`Dibawah Standar` → `30/20/10`. `something wrong` **ikut else → nilai terendah** (5/10); standard **kosong** juga **ikut else** (bukan 0). | `[KEPUTUSAN]` |
| 31 | **Skema nilai standard**: `nilaiStandard` default per Kelompok Jabatan disimpan di **`KelompokKompetensi`** (5.1.1); `StandarKompetensiOverride` (5.6) meng-override-nya per jabatan. Master kompetensi **Manajerial & 360 terpisah** (baris master per kategori; daftar saat ini identik, dapat berevolusi mandiri). Nilai aktual `levelWajib` & `nilaiStandard` adalah **data runtime** (diisi admin per jabatan saat membangun Standar) — bukan TBD spec. | `[KEPUTUSAN]` |
| 32 | **Klarifikasi penilaian & model**: (a) skala Manajerial/360 **1–5, desimal diperbolehkan**; (b) **perbedaan instrumen** Manajerial (perilaku manajerial langsung) vs 360 (persepsi sekitar; 1 rater utk MVP) dgn item & `nilaiStandard` terpisah; (c) **Tingkat Kepentingan tidak memengaruhi penilaian** sekarang — disimpan utk keperluan nanti (agregasi); (d) istilah disatukan: **"Manajerial"** (bukan "Kepemimpinan") & **"Kelompok Jabatan"**; (e) `kualifikasiPendidikan` **dihapus** (duplikat `pendidikanTerakhir` + `bidangKeilmuan`); (f) `urusanPemerintah` & `ikhtisar` berada di **Standar**; (g) matching ASN↔jabatan: **normalisasi + cocok persis**, tidak ditemukan → **auto-create** jabatan; (h) ASN tanpa standar aktif → **penugasan diblokir** hingga standar aktif. | `[KEPUTUSAN]` |

---

## 4. Peran Pengguna

| Peran | Kemampuan |
|---|---|
| **Admin** | Akses penuh: impor ASN, kelola kelompok jabatan, jabatan & standar, buat/kelola sesi, tugaskan ASN, finalisasi hasil. |
| **Penilai** | Menilai ASN yang ditugaskan padanya dalam sesi aktif. |
| **ASN** | Melihat data dan hasil penilaian dirinya. |

`[TBD]` Detail autentikasi & identitas pengguna (nanti). Untuk MVP: role switcher di UI dev.

---

## 5. Model Data

Rancangan entitas & relasi. Nama tabel/kolom final menyusul saat implementasi Drizzle.
Semua status di bawah `[USULAN]` kecuali dinyatakan lain.

### 5.0 Konsep Penilaian (anchor) `[KEPUTUSAN]`

Model penilaian dibangun di atas dua konsep domain:

- **Dimensi Penilaian** — salah satu dari **5 kelompok** yang menghasilkan skor tersendiri:
  `Bidang`, `Manajerial`, `360`, `Diklat Kompetensi`, `Syarat Jabatan`.
- **Item Penilaian** — butir yang dinilai di dalam sebuah dimensi (8 kompetensi per dimensi
  Bidang/Manajerial/360; 3 jenis utk Diklat; 5 item utk Syarat).

Alur umum (pola dua langkah, §5.12.3): **item → label → konversi label → nilai → jumlah per
dimensi → skor dimensi** → agregasi antar-dimensi → **predikat akhir** (formula `[TBD]`).

Istilah terkait dipakai konsisten: `kategori` **hanya** utk master Kompetensi (`bidang` /
`manajerial` / `360`); `blok` adalah istilah presentasi UI (lihat UI-SPEC); `jenis` hanya utk
diklat (`teknis` / `manajerial` / `fungsional`).

### 5.1 Kelompok Jabatan

Gabungan **Jenis/Kelompok Jabatan** (satu vocabulary). Penyedia set default kompetensi
Manajerial & 360. `[KEPUTUSAN]`

| Field | Tipe | Keterangan |
|---|---|---|
| id | uuid | PK |
| nama | string | mis. `Pelaksana`, `Ahli Pertama`, `Ahli Muda`, `Ahli Madya` |

#### 5.1.1 KelompokKompetensi (set default Manajerial & 360 per kelompok) `[KEPUTUSAN]`

Set default kompetensi Manajerial & 360 per Kelompok Jabatan, beserta `nilaiStandard` tiap
kompetensi. Manajerial & 360 **terpisah** (master & nilai masing-masing, keputusan #31).

| Field | Tipe | Keterangan |
|---|---|---|
| kelompokJabatanId | FK → Kelompok Jabatan | |
| kompetensiId | FK → Kompetensi | kategori `manajerial` / `360` |
| kategori | enum | `manajerial` / `360` |
| nilaiStandard | float | nilai default perbandingan (skala 1–5, desimal diperbolehkan) `[KEPUTUSAN]` |

### 5.2 Jabatan

Identitas jabatan (stabil). Konten profil berada di Standar.

| Field | Tipe | Keterangan |
|---|---|---|
| id | uuid | PK |
| kode | string | Kode Jabatan (dari TSV: `1`, `2`, …) |
| nama | string | Nama Jabatan (mis. `Analis Layanan Umum`) |
| kelompokJabatanId | FK → Kelompok Jabatan | `[KEPUTUSAN]` |

`urusanPemerintah` & `ikhtisar/tugas` berada di **Standar** (per versi). `[KEPUTUSAN]`

### 5.3 Standar (satu baris per versi)

Profil kompetensi sebuah jabatan pada satu versi. Berisi **dimensi**: **Bidang** (lewat 5.5),
**Diklat Kompetensi** (5.3.1), **Syarat Jabatan** (5.3.2); dimensi Manajerial & 360 lewat 5.6.

| Field | Tipe | Keterangan |
|---|---|---|
| id | uuid | PK |
| jabatanId | FK → Jabatan | |
| versi | int | Nomor versi (1, 2, …) |
| aktif | boolean | Tepat satu `true` per jabatan `[KEPUTUSAN]` |
| ikhtisar | text | Ikhtisar / Tugas Jabatan |
| urusanPemerintah | string | Urusan Pemerintah |
| createdAt | datetime | |

#### 5.3.1 StandarDiklat (syarat diklat per jenis) `[KEPUTUSAN]`

| Field | Tipe | Keterangan |
|---|---|---|
| standarId | FK → Standar | |
| jenis | enum | `teknis` / `manajerial` / `fungsional` |
| modeKonten | enum | `daftar` / `deskripsi` — tiap jenis memakai salah satu `[KEPUTUSAN]` |
| daftar | string[] | bila `daftar`: nama-nama diklat yang dibutuhkan (multi-value) |
| deskripsi | text | bila `deskripsi`: penjelasan jenis diklat yang dibutuhkan |
| kepentingan | enum | Tingkat Kepentingan: `Penting` / `Mutlak` `[KEPUTUSAN]` |

#### 5.3.2 StandarSyarat (syarat jabatan) `[KEPUTUSAN]`

| Field | Tipe | Keterangan |
|---|---|---|
| standarId | FK → Standar | |
| item | enum | `pengalaman`, `pangkat`, `jenjangPendidikan`, `bidangIlmu`, `predikatSKP` |
| nilai | string | nilai syarat (mis. `Penata Muda`, `S1/D4`, `Baik`) |
| kepentingan | enum | `Penting` / `Mutlak` — `[TBD]` item mana yang memakai (referensi TSV: pendidikan & pengalaman) |

### 5.4 Kompetensi (master, ber-kategori) `[KEPUTUSAN]`

Butir kemampuan yang dinilai, dikelompokkan **kategori** (`bidang` / `manajerial` / `360`):

| Kategori | Isi | Didefinisikan di |
|---|---|---|
| `bidang` | 8 kompetensi teknis: Penguasaan regulasi, Teknologi informasi, Konsep surat/naskah dinas, Keterampilan menulis, Ketelitian/detail, Kerapihan bekerja, Kemandirian, Multitasking | per-jabatan (level wajib di Standar) |
| `manajerial` | Berpikir Analitis, Adaptasi terhadap Perubahan, Integritas, Keuletan, Inisiatif, Kerja Sama, Berorientasi Pada Pelayanan, Interaksi Sosial | default per **Kelompok Jabatan**, override per jabatan |
| `360` | (saat ini daftarnya sama dgn manajerial) | default per **Kelompok Jabatan**, override per jabatan; baris master **terpisah** per kategori (duplikasi sengaja agar dapat berevolusi mandiri, keputusan #31) |

| Field | Tipe | Keterangan |
|---|---|---|
| id | uuid | PK |
| kategori | enum | `bidang` / `manajerial` / `360` |
| kode | int | urutan dalam kategori |
| nama | string | |

Master `manajerial` & `360` **terpisah** (keputusan #31): salinan baris sendiri per kategori,
daftar saat ini identik, dapat berevolusi mandiri.

**Perbedaan instrumen** (keputusan #32): instrumen Manajerial menilai perilaku manajerial
langsung oleh penilai; instrumen 360 menilai persepsi dari sudut pandang sekitar (multi-sumber
dalam konsep umum; utk MVP dinilai 1 rater = penilai, keputusan #24) dgn item & `nilaiStandard`
terpisah.

Level wajib / ambang dimensi Manajerial & 360: model perbandingan `nilai ASN` vs `nilaiStandard`
per kompetensi (keputusan #27); nilai aktual = data runtime (keputusan #31).

### 5.5 StandarKompetensi (level wajib per kompetensi bidang per standar)

| Field | Tipe | Keterangan |
|---|---|---|
| standarId | FK → Standar | |
| kompetensiId | FK → Kompetensi | kategori `bidang` |
| levelWajib | enum | Level yang disyaratkan: `KURANG` / `CUKUP` / `BAIK` / `BAIK SEKALI` `[KEPUTUSAN]` |

### 5.6 StandarKompetensiOverride (override Manajerial/360 per standar)

Bila standar sebuah jabatan **meng-override** set default kelompoknya (`KelompokKompetensi`,
5.1.1). `nilaiStandard` di sini menggantikan nilai default kelompok untuk kompetensi tsb.

| Field | Tipe | Keterangan |
|---|---|---|
| standarId | FK → Standar | |
| kompetensiId | FK → Kompetensi | kategori `manajerial` / `360` |
| nilaiStandard | float | ambang perbandingan (skala 1–5, desimal diperbolehkan), per kompetensi `[KEPUTUSAN]` |

### 5.7 ASN

| Field | Tipe | Keterangan |
|---|---|---|
| id | uuid | PK |
| nip | string | Unik, kunci dari sistem sumber `[KEPUTUSAN]` |
| nama | string | |
| pangkat | string | mis. `Penata Muda` |
| golonganRuang | string | mis. `IIIb` |
| jabatanId | FK → Jabatan | Jabatan saat ini (baris impor terakhir) |
| jenisJabatan | string | kategori jabatan (vocab **Kelompok Jabatan**) `[KEPUTUSAN]` |
| pendidikanTerakhir | string | mis. `S2`, `S1/D4`, `SMA Sederajat` |
| bidangKeilmuan | string | |
| unitOrganisasi | string | hanya info, tanpa grouping `[KEPUTUSAN]` |
| diklatTeknis | string[] | riwayat diklat teknis (terstruktur per jenis) `[KEPUTUSAN]` |
| diklatManajerial | string[] | riwayat diklat manajerial (istilah disatukan: "Manajerial") `[KEPUTUSAN]` |
| diklatFungsional | string[] | riwayat diklat fungsional `[KEPUTUSAN]` |
| pengalamanJabatan | string | |
| kategoriNilaiSKP | enum | `Baik` / `Sangat Baik` / … (diimpor) `[KEPUTUSAN]` |
| predikatKinerja | enum | `Sesuai Ekspektasi` / `Diatas Ekspektasi` / … (diimpor) `[KEPUTUSAN]` |
| createdAt / updatedAt | datetime | |

Riwayat perpindahan jabatan disimpan di tabel `ASN_JabatanHistory` (asnId, jabatanId, tglBerlaku/importBatchId). `[KEPUTUSAN]`

### 5.8 ImportBatch

Audit tiap impor ASN.

| Field | Tipe |
|---|---|
| id | uuid |
| fileNama | string |
| fileTanggal | datetime |
| jumlahBaris | int |
| jumlahAsnBaru / diupdate / gagal | int |
| status | enum: `berhasil` / `sebagian` / `gagal` |

`[TBD]` Format persis file impor ASN (kolom, delimiter). Kolom mengikuti profil ASN di atas
(**tanpa blok nilai**); butuh contoh file nyata.

### 5.9 Sesi Penilaian

| Field | Tipe | Keterangan |
|---|---|---|
| id | uuid | |
| nama | string | |
| periode | string | `[TBD]` tahun / semester |
| status | enum | `draft` → `aktif` → `menunggu_finalisasi` → `selesai` `[USULAN]` |
| createdAt / finalizedAt | datetime | |

### 5.10 Penugasan (Sesi × ASN × Penilai)

| Field | Tipe | Keterangan |
|---|---|---|
| id | uuid | |
| sesiId | FK → Sesi | |
| asnId | FK → ASN | |
| penilaiId | FK → Pengguna | Tepat satu penilai per ASN `[KEPUTUSAN]` |
| standarSnapshotId | FK → Standar | Versi standar yang dikunci saat penugasan dibuat `[KEPUTUSAN]` |
| status | enum | `belum` → `disubmit` `[USULAN]` |

### 5.11 Penilaian Kompetensi (per penugasan × kompetensi)

Dimensi `bidang` dibandingkan dgn `levelWajib` (skala level 4 tingkat); dimensi `manajerial` & `360`
dibandingkan dgn `nilaiStandard` per kompetensi (pola dua langkah, lihat 5.12.3).

| Field | Tipe | Keterangan |
|---|---|---|
| penugasanId | FK → Penugasan | |
| kompetensiId | FK → Kompetensi | |
| kategori | enum | `bidang` / `manajerial` / `360` (cermin kategori kompetensi) |
| skor | float | nilai input (`manajerial`, `360`): skala 1–5, desimal diperbolehkan; `bidang`: nilai ASN (level `KURANG`/`CUKUP`/`BAIK`/`BAIK SEKALI`) `[KEPUTUSAN]` |
| label | enum | label final, otomatis dari perbandingan lalu dapat di-override penilai. `bidang`: `Diatas Standar` / `Sesuai Standar` / `Dibawah Standar -1/-2/-3`; `manajerial`/`360`: `Diatas Standar` / `Sesuai Standar` / `Dibawah Standar`. Plus `something wrong` (status validitas) utk semua `[KEPUTUSAN]` |
| nilaiKonversi | float | angka hasil konversi label final (`bidang`: 3/2.5/2/1.5/1/0; `manajerial`/`360`: 4/3/1/0) `[KEPUTUSAN]` |

### 5.12 Penilaian Diklat & Syarat (per penugasan × item)

Penilaian **dimensi** **diklat** & **syarat** memakai output **berskala** (bukan ya/tidak). `[KEPUTUSAN]`
Skala diklat (keputusan #29) & syarat (keputusan #30) sudah ditetapkan.

#### 5.12.1 PenilaianDiklat (per penugasan × jenis diklat)

Penilai **membandingkan manual** daftar diklat ASN (diimpor) vs syarat standard per jenis
(`teknis` / `manajerial` / `fungsional`) dan menetapkan **satu label secara subjektif**; tanpa
perhitungan otomatis, tanpa override. Angka diturunkan dari label.

| Field | Tipe | Keterangan |
|---|---|---|
| penugasanId | FK → Penugasan | |
| jenis | enum | `teknis` / `manajerial` / `fungsional` |
| skalaNilai | enum | `Sesuai` / `Relevan` / `Tidak Sesuai` / `something wrong` / `empty` `[KEPUTUSAN]` |
| nilaiKonversi | float | angka hasil konversi `skalaNilai` (`Sesuai→4`, `Relevan→3`, `Tidak Sesuai→1`, `something wrong→1`, `empty→0`) `[KEPUTUSAN]` |
| catatan | text | opsional |

Catatan: `something wrong` (data tidak sah / tidak dapat dinilai) **ikut else → 1** (tanpa cabang
validitas). `empty` → `0`, diturunkan dari standard yang **kosong** utk jenis tsb — bukan pilihan penilai.

#### 5.12.2 PenilaianSyarat (per penugasan × item syarat)

Label per item (keputusan #30): `pengalaman` & `bidangIlmu` **manual** (tanpa override);
`pangkat` & `jenjangPendidikan` **auto + override**; `predikatSKP` **auto penuh tanpa override**.

| Field | Tipe | Keterangan |
|---|---|---|
| penugasanId | FK → Penugasan | |
| item | enum | `pengalaman`, `pangkat`, `jenjangPendidikan`, `bidangIlmu`, `predikatSKP` |
| skalaNilai | enum | per item: `pengalaman`/`bidangIlmu`: `Sesuai`/`Relevan`/`Tidak Sesuai`; `pangkat`/`jenjangPendidikan`: `Lebih Tinggi`/`Sesuai`/`Lebih Rendah`; `predikatSKP`: `Diatas Standar`/`Sesuai Standar`/`Dibawah Standar`; plus `something wrong` (data tidak sah) utk semua item `[KEPUTUSAN]` |
| nilaiKonversi | float | angka hasil konversi `skalaNilai` (25/15/5; 30/20/10; 20/15/10; 30/20/10) `[KEPUTUSAN]` |
| catatan | text | opsional |

Catatan: `something wrong` (data tidak sah / tidak dapat dinilai) **ikut else → nilai terendah**
(5/10); standard **kosong** utk item juga **ikut else** (bukan 0). Bobot item berbeda; max
skor dimensi Syarat = **130**.

Catatan `predikatSKP`: otomatis penuh (tanpa override), membandingkan `kategoriNilaiSKP` ASN vs
nilai `predikatSKP` standar. `[KEPUTUSAN]`

Urutan `kategoriNilaiSKP` (dipakai utk auto `predikatSKP`, keputusan #30):
`Kurang` < `Cukup` < `Baik` < `Sangat Baik` — label `Diatas Standar` bila > nilai standar,
`Sesuai Standar` bila sama, `Dibawah Standar` bila < nilai standar. `[KEPUTUSAN]`

### 5.12.3 Skor numerik per dimensi — pola dua langkah `[KEPUTUSAN]`

Pola umum setiap item: **produce label → konversi label → angka → jumlah per dimensi**.

1. **Buat label** — salah satu dari:
   - **Perbandingan** nilai input vs standard (Bidang vs `levelWajib`; Manajerial & 360 vs `nilaiStandard` per kompetensi).
   - **Penilaian semantik** langsung oleh penilai (Diklat & Syarat, keputusan #22).
2. **Konversi label → angka** lewat tabel per dimensi, lalu **dijumlahkan** menjadi skor dimensi.

Tabel konversi (label → nilai) & contoh per dimensi di `knowledges/scoring-examples/`
(`bidang.txt`, `manajerial.txt`, `360.txt`, `diklat.txt`, `syarat-jabatan.txt`).

**Bidang** (keputusan #28):
- Skala level: `KURANG < CUKUP < BAIK < BAIK SEKALI` (nilai ASN & `levelWajib`).
- Label dari selisih peringkat: `Diatas Standar` (selisih > 0) / `Sesuai Standar` (= 0) /
  `Dibawah Standar -1/-2/-3` (selisih −1/−2/−3). Tier **asimetris**.
- Angka: `Diatas→3`, `Sesuai→2.5`, `Dibawah -1→2`, `-2→1.5`, `-3→1`.
- Otomatis dahulu, penilai **menyesuaikan label**. Nilai ASN (level), label final & angka disimpan.

Contoh (Bidang): `Diatas 3 + Sesuai 2.5 + Dibawah -1 2 + Dibawah -1 2 + Dibawah -2 1.5 +
Dibawah -3 1 + override Sesuai→Diatas 3 + something wrong 0` = skor dimensi **15**.

**Manajerial & 360** (keputusan #27):
- Label: `Diatas Standar` / `Sesuai Standar` / `Dibawah Standar` — dari `nilai ASN` vs `nilaiStandard`.
- Angka: `Diatas→4`, `Sesuai→3`, `Dibawah→1`.
- `something wrong` = **status validitas** (data tidak sah / tidak dapat dinilai) → `0`, bukan hasil perbandingan.
- Penilai dapat **meng-override label**; angka mengikuti label final. Nilai ASN, label final & angka disimpan.

Contoh (360): `Diatas 4 + Sesuai 3 + Dibawah 1 + something wrong 0 + Diatas 4 + override Sesuai→Diatas 4 + Dibawah 1 + Sesuai 3` = skor dimensi **20**.

**Diklat** (keputusan #29):
- Penilai **membandingkan manual** daftar diklat ASN (impor) vs syarat standard per jenis (teknis/manajerial/fungsional), menetapkan satu label **subjektif**; tanpa perhitungan otomatis, tanpa override.
- Label: `Sesuai` / `Relevan` / `Tidak Sesuai`.
- Angka: `Sesuai→4`, `Relevan→3`, `Tidak Sesuai→1`.
- `something wrong` → **1** (ikut else, tanpa cabang validitas); `empty` (standard kosong) → **0**, turunan standar.
- `Tingkat Kepentingan` tidak memengaruhi label per jenis.

Contoh (Diklat): `teknis Sesuai 4 + manajerial Relevan 3 + fungsional empty (standard kosong) 0` = skor dimensi **7**.

**Syarat Jabatan** (keputusan #30):
- 5 item, **bobot berbeda**; max skor dimensi **130**.
- **Manual** (semantik, tanpa override): `pengalaman` & `bidangIlmu` → `Sesuai`/`Relevan`/`Tidak Sesuai` → `25/15/5`.
- **Auto + override**: `pangkat` → `Lebih Tinggi`/`Sesuai`/`Lebih Rendah` → `30/20/10`; `jenjangPendidikan` → `20/15/10`.
- **Auto penuh tanpa override**: `predikatSKP` (`kategoriNilaiSKP` vs `predikatSKP`) → `Diatas`/`Sesuai`/`Dibawah Standar` → `30/20/10`.
- `something wrong` → **nilai terendah** (5/10); standard **kosong** → juga **nilai terendah** (bukan 0).

Contoh (Syarat): `pengalaman Sesuai 25 + pangkat Sesuai 20 + pendidikan Lebih Tinggi 20 + bidang Sesuai 25 + predikat Diatas 30` = skor dimensi **120**.

Formula gabungan antar-dimensi → **predikat akhir** `[TBD]`.

### 5.13 Pengguna

| Field | Tipe |
|---|---|
| id | uuid |
| nama | string |
| role | enum: `admin` / `penilai` / `asn` |

`[TBD]` Kaitannya dengan autentikasi nanti.

---

## 6. Alur Utama

### 6.1 Impor ASN (Admin)

1. Admin membuka halaman impor, memilih file **TSV/CSV** (format runtime; detail kolom `[TBD]`).
2. Sistem mem-parse baris → field profil ASN (sesuai §5.7): nip, nama, pangkat, golonganRuang,
   jabatan, jenisJabatan, pendidikanTerakhir, bidangKeilmuan, unitOrganisasi, diklat
   (terstruktur per jenis: teknis / manajerial / fungsional), pengalaman, kategoriNilaiSKP,
   predikatKinerja. **Tanpa blok nilai.**
3. Upsert per NIP; jika jabatan berubah dari catatan terakhir → tulis `ASN_JabatanHistory`.
4. Tampilkan ringkasan: baru / diperbarui / gagal. Buat `ImportBatch`.

> Catatan: hanya master data yang diimpor. Nilai penilaian **tidak pernah** diimpor. `[KEPUTUSAN]`
> File Excel (`.xlsx`) hanya dipakai saat pengembangan untuk menentukan struktur halaman/tabel,
> dibaca dengan `read-excel-file` via skrip dev. `[KEPUTUSAN]`

### 6.2 Kelola Kelompok Jabatan (Admin)

- Daftar kelompok jabatan beserta set default kompetensi Manajerial & 360.
- `[TBD]` Sejauh mana CRUD kelompok jabatan; set default kompetensi dapat diedit langsung (lihat UI-SPEC U2.4).

### 6.3 Kelola Jabatan (Admin)

- Daftar jabatan (seeded dari nilai unik impor / referensi TSV).
- `[TBD]` Sejauh mana CRUD jabatan; apakah nama diubah manual memengaruhi matching ASN.

### 6.4 Kelola Standar (Admin) `[KEPUTUSAN]`

1. Pilih jabatan → buat versi standar baru (atau edit draf).
2. Isi **dimensi Bidang**: level wajib per kompetensi.
3. Isi **dimensi Diklat Kompetensi** (teknis/manajerial/fungsional) & **Syarat Jabatan**
   (pengalaman, pangkat, jenjang pendidikan minimal, bidang ilmu, predikat SKP) — reorganisasi
   dari field standar, bukan data baru.
4. **Dimensi manajerial** & **360** mengambil default dari Kelompok Jabatan; dapat di-override
   pada versi standar ini.
5. Saat aktivasi: versi lain jabatan itu otomatis non-aktif.
6. Versi lama tetap tersimpan (riwayat).

### 6.5 Sesi Penilaian

1. Admin buat sesi (`draft`) → set aktif.
2. Admin tugaskan ASN ke sesi (dan penilai). Saat penugasan dibuat, **snapshot** standar
   diambil dari jabatan ASN → `standarSnapshotId`.
3. Penilai menilai; untuk tiap ASN:
   - **Bidang**: tiap kompetensi → `skor` (nilai ASN level); label & angka dihitung otomatis (bisa disesuaikan penilai).
   - **Manajerial** & **360**: tiap kompetensi → `skor` (1–5); label & angka dihitung otomatis (bisa di-override penilai).
   - **Diklat Kompetensi**: tiap jenis (teknis/manajerial/fungsional) → `skalaNilai` (`Sesuai`/`Relevan`/`Tidak Sesuai`/`empty`).
   - **Syarat Jabatan**: tiap item → `skalaNilai` (per item: manual/auto, override per item; predikat auto penuh).
4. Penilai submit penugasannya.
5. Semua penugasan disubmit → sesi masuk `menunggu_finalisasi`.
6. Admin finalisasi → hasil terlihat ASN. Sesi `selesai`.

Catatan: ASN tanpa standar aktif → penugasan diblokir hingga standar aktif (keputusan #32h).

### 6.6 Melihat Hasil (ASN)

- ASN melihat hasil sesi yang sudah difinalisasi, sesuai peran.

### 6.7 Role Switcher (dev) `[KEPUTUSAN]`

- Tanpa login; tombol/link dev untuk berpindah peran guna melihat perbedaan layar.

---

> Spesifikasi **rute, layar, komponen & desain** dipindah ke `knowledges/UI-SPEC.md` (U1–U3).

## 7. Matriks Peran × Layar × Aksi

| Aksi | Admin | Penilai | ASN |
|---|---|---|---|
| Impor ASN | ✔ | — | — |
| Kelola kelompok jabatan, jabatan & standar | ✔ | baca | — |
| Buat/atur sesi, tugaskan | ✔ | — | — |
| Menilai (bidang, manajerial, 360, diklat, syarat) | — | ✔ (tugasan) | — |
| Submit penilaian | — | ✔ (tugasan) | — |
| Finalisasi hasil | ✔ | — | — |
| Lihat hasil sesi | ✔ | ✔ | ✔ (dirinya) |

---

## 8. Milestones (Urutan Bangun)

1. **Shell & role switcher** — layout, navigasi, dev switcher peran.
2. **Kelompok Jabatan, Jabatan & Standar** — CRUD kelompok jabatan (+ default manajerial/360);
   CRUD jabatan; CRUD/versi/aktivasi standar (bidang, diklat kompetensi, syarat jabatan +
   override manajerial/360); seed dari referensi.
3. **Impor ASN** — unggah TSV/CSV profil lengkap (diklat terstruktur per jenis), upsert per NIP,
   riwayat jabatan, daftar & detail ASN.
4. **Sesi & Penugasan** — buat sesi, tugaskan ASN + penilai (1:1), snapshot standar.
5. **Penilaian** — UI penilai: form per ASN (bidang, manajerial, 360, diklat, syarat), submit.
6. **Finalisasi & Hasil** — finalisasi admin, tampilan hasil per ASN, dashboard.
7. **Polish** — validasi, empty states, dark mode, dsb.

---

## 9. Daftar TBD (akan ditentukan kemudian)

- **Skala level** Bidang (`KURANG/CUKUP/BAIK/BAIK SEKALI`) ditetapkan (keputusan #28); nilai aktual `levelWajib` = **data runtime** (diisi admin per jabatan).
- **Skala ganda** (label level utk Bidang vs numerik utk Manajerial/360): **dipertahankan**; skala Manajerial/360 **1–5, desimal diperbolehkan** (keputusan #32); nilai aktual `nilaiStandard` = **data runtime**.
- **Skala output** dimensi diklat (`Sesuai`/`Relevan`/`Tidak Sesuai` → 4/3/1, `empty`→0) & **syarat jabatan** (per item, keputusan #30) sudah ditetapkan.
- **Ambang Manajerial/360**: model perbandingan `nilai ASN` vs `nilaiStandard` (keputusan #27); skema default/override (keputusan #31); nilai aktual = **data runtime**.
- **Perbedaan instrumen** Manajerial vs 360: **ditetapkan** (keputusan #32) — manajerial = perilaku langsung, 360 = persepsi sekitar (1 rater utk MVP).
- **Tingkat Kepentingan** (diklat & syarat): **tidak memengaruhi penilaian** sekarang (keputusan #32); disimpan utk keperluan nanti (agregasi).
- **Terminologi disatukan** (keputusan #32): "Diklat **Manajerial**" & **"Kelompok Jabatan"**.
- `kualifikasiPendidikan` **dihapus** — duplikat `pendidikanTerakhir` + `bidangKeilmuan` (keputusan #32).
- `urusanPemerintah` & `ikhtisar` berada di **Standar** (keputusan #32).
- **Matching ASN↔jabatan** (keputusan #32): normalisasi + cocok persis; tidak ditemukan → **auto-create** jabatan (flag utk review admin).
- **ASN tanpa standar aktif** (keputusan #32): **penugasan diblokir** hingga jabatannya punya standar aktif.
- Master kompetensi `manajerial` & `360`: **terpisah** (keputusan #31) — daftar saat ini identik, dapat berevolusi mandiri.
- Tabel konversi **label → nilai numerik** per dimensi sudah ditetapkan (keputusan #27–#30); contoh per dimensi di `knowledges/scoring-examples/`.
- **Ditunda ke tahap berikutnya:** Formula **agregasi akhir** → predikat akhir (termasuk peran `Tingkat Kepentingan`). 
- **Ditunda ke tahap berikutnya:** Format persis **file impor ASN** (kolom TSV/CSV, delimiter, urutan) — butuh contoh file nyata.
- **Ditunda ke tahap berikutnya:** **Autentikasi** & pembuatan akun pengguna (penilai/ASN).
- **Ditunda ke tahap berikutnya:** **Periode sesi** (tahun/semester) & kapasitas data (paginasi).
