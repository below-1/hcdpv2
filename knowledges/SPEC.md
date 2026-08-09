# SPEC — Aplikasi Penilaian ASN (hcdpv2)

Dokumen spesifikasi **domain** (living document): tujuan, model data, dan alur logika.
Merepresentasikan **keadaan saat ini**; item yang belum diputuskan ditandai `[TBD]` / `[USULAN]`.
Riwayat keputusan tidak dicatat di dokumen ini — tersedia di riwayat git.

> Referensi data:
> - Standar jabatan: `knowledges/standards-example.tsv`
> - Bentuk data ASN & hasil penilaian (referensi): `knowledges/data-asn.xlsx`

## Legenda status

- `[USULAN]` — usulan kerja; perlu konfirmasi.
- `[TBD]` — belum diputuskan, akan ditentukan kemudian.

---

## 1. Tujuan & Ruang Lingkup

Aplikasi untuk mengelola penilaian ASN (Aparatur Sipil Negara) di sebuah instansi:

1. Mengelola data ASN dan jabatan (bersumber dari sistem lain via impor berkala/on-demand).
2. Mengelola **standar jabatan** (profil kompetensi) per jabatan, dengan versi dan satu versi aktif.
3. Menyelenggarakan **sesi penilaian**: admin membentuk sesi, menugaskan ASN, penilai menilai
   di dalam aplikasi, admin memfinalisasi, ASN melihat hasilnya.

### Batasan MVP

- Tanpa autentikasi — memakai **role switcher** khusus dev.
- Output hanya di layar (belum ada ekspor/PDF).
- Tidak ada CRUD untuk data ASN — hanya impor + tampil + riwayat.
- Struktur organisasi datar (tanpa unit/eselon).

---

## 2. Glosarium

| Istilah | Definisi |
|---|---|
| ASN | Pegawai negeri sipil yang dinilai. Diidentifikasi unik lewat **NIP**. |
| Jabatan | Posisi/jabatan. Setiap ASN memiliki satu jabatan (dari impor terakhir). |
| Kelompok Jabatan | Gabungan jenis/kelompok jabatan (mis. `Pelaksana`, `Ahli Muda`). Penyedia set default kompetensi Manajerial & 360. |
| Standar | Profil kompetensi sebuah jabatan: **dimensi Bidang** (8, level wajib), **Manajerial** & **360** (default kelompok / override), **Diklat Kompetensi**, dan **Syarat Jabatan**. Ber-versi, **satu aktif** per jabatan. |
| Kompetensi | Butir kemampuan yang dinilai, ber-kategori `bidang` / `manajerial` / `360`. `kategori` hanya dipakai utk master Kompetensi — bukan sinonim dimensi. |
| Dimensi Penilaian | Salah satu dari **6 kelompok penilaian** yang menghasilkan skor tersendiri dan diagregasikan ke predikat akhir: `Bidang`, `Manajerial`, `360`, `Diklat Kompetensi`, `Syarat Jabatan`, `Potensi`. Tiap dimensi berisi **Item Penilaian**; skor dimensi = jumlah/rata-rata nilai item-nya. |
| Item Penilaian | Butir yang dinilai di dalam sebuah dimensi: 8 kompetensi (Bidang/Manajerial/360), 3 jenis (Diklat), 5 item (Syarat), 13 item (Potensi). Tiap item → label → nilai konversi. |
| Diklat Kompetensi | Dimensi penilaian utk tiap jenis diklat (`teknis` / `manajerial` / `fungsional`); tiap jenis berupa **daftar** diklat ATAU **deskripsi** kebutuhan, plus tingkat kepentingan. |
| Syarat Jabatan | Dimensi penilaian berisi syarat: Pengalaman Jabatan, Pangkat Minimal, Jenjang Pendidikan Minimal, Bidang Ilmu, Predikat Nilai SKP. |
| Potensi Dimensi | Dimensi penilaian berisi 13 item integer 0–100 (`KB`, `KK`, `MM`, `PK`, `POL`, `TEG`, `PD`, `KD`, `TAAT`, `SE`, `DTS`, `MB`, `ID`). Tanpa standar baseline; skor dimensi = rata-rata 13 item. |
| Penilaian Diklat/Syarat | Penilaian **dimensi** diklat & syarat memakai output **berskala** (bukan ya/tidak): diklat `Sesuai`/`Relevan`/`Tidak Sesuai`; syarat per-item. |
| Sesi Penilaian | Satu putaran penilaian untuk sekelompok ASN. |
| Penugasan | Kaitan satu ASN ke dalam sesi (termasuk snapshot standar yang dipakai). |
| Penilai (assessor) | Pengguna yang menilai ASN dalam sesi (1 ASN : 1 penilai). |
| Finalisasi | Tindakan admin menutup hasil sehingga terlihat ASN. |
| Snapshot standar | Salinan versi standar yang dikunci saat penugasan dibuat — perubahan standar setelahnya tidak mengubah hasil sesi. |
| Snapshot ASN | Salinan field penilaian ASN (`diklat*`, `pangkat`/`golonganRuang`, `pendidikanTerakhir`, `bidangKeilmuan`, `pengalamanJabatan`, `kategoriNilaiSKP`, `predikatKinerja`) yang dikunci di penugasan — penilai melihat & perhitungan syarat memakai data ini, bukan data ASN live. |

---

## 3. Peran Pengguna

| Peran | Kemampuan |
|---|---|
| **Admin** | Akses penuh: impor ASN, kelola kelompok jabatan, jabatan & standar, buat/kelola sesi, tugaskan ASN, finalisasi hasil. |
| **Penilai** | Menilai ASN yang ditugaskan padanya dalam sesi aktif. |
| **ASN** | Melihat data dan hasil penilaian dirinya. |

`[TBD]` Detail autentikasi & identitas pengguna (nanti). Untuk MVP: role switcher di UI dev.

---

## 4. Model Data

Rancangan entitas & relasi. Nama tabel/kolom final menyusul saat implementasi Drizzle.
Semua status di bawah `[USULAN]` kecuali dinyatakan lain.

### 4.0 Konsep Penilaian (anchor)

Model penilaian dibangun di atas dua konsep domain:

- **Dimensi Penilaian** — salah satu dari **6 kelompok** yang menghasilkan skor tersendiri:
  `Bidang`, `Manajerial`, `360`, `Diklat Kompetensi`, `Syarat Jabatan`, `Potensi`.
- **Item Penilaian** — butir yang dinilai di dalam sebuah dimensi (8 kompetensi per dimensi
  Bidang/Manajerial/360; 3 jenis utk Diklat; 5 item utk Syarat; 13 item integer 0–100 utk Potensi).

Alur umum (pola dua langkah, §4.12.3): **item → label → konversi label → nilai → jumlah per
dimensi → skor dimensi** → agregasi antar-dimensi → **predikat akhir** (formula `[TBD]`).

Istilah terkait dipakai konsisten: `kategori` **hanya** utk master Kompetensi (`bidang` /
`manajerial` / `360`); `blok` adalah istilah presentasi UI; `jenis` hanya utk
diklat (`teknis` / `manajerial` / `fungsional`).

### 4.1 Kelompok Jabatan

Gabungan **Jenis/Kelompok Jabatan** (satu vocabulary). Penyedia set default kompetensi
Manajerial & 360.

| Field | Tipe | Keterangan |
|---|---|---|
| id | uuid | PK |
| nama | string | mis. `Pelaksana`, `Ahli Pertama`, `Ahli Muda`, `Ahli Madya` |

#### 4.1.1 KelompokKompetensi (set default Manajerial & 360 per kelompok)

Set default kompetensi Manajerial & 360 per Kelompok Jabatan, beserta `nilaiStandard` tiap
kompetensi. Manajerial & 360 **terpisah** (master & nilai masing-masing).

| Field | Tipe | Keterangan |
|---|---|---|
| kelompokJabatanId | FK → Kelompok Jabatan | |
| kompetensiId | FK → Kompetensi | kategori `manajerial` / `360` |
| kategori | enum | `manajerial` / `360` |
| nilaiStandard | float | nilai default perbandingan (skala 1–5, desimal diperbolehkan) |

### 4.2 Jabatan

Identitas jabatan (stabil). Konten profil berada di Standar.

| Field | Tipe | Keterangan |
|---|---|---|
| id | uuid | PK |
| kode | string | Kode Jabatan (dari TSV: `1`, `2`, …) |
| nama | string | Nama Jabatan (mis. `Analis Layanan Umum`) |
| kelompokJabatanId | FK → Kelompok Jabatan | |

`urusanPemerintah` & `ikhtisar/tugas` berada di **Standar** (per versi).

### 4.3 Standar (satu baris per versi)

Profil kompetensi sebuah jabatan pada satu versi. Berisi **dimensi**: **Bidang** (lewat 4.5),
**Diklat Kompetensi** (4.3.1), **Syarat Jabatan** (4.3.2); dimensi Manajerial & 360 lewat 4.6.

| Field | Tipe | Keterangan |
|---|---|---|
| id | uuid | PK |
| jabatanId | FK → Jabatan | |
| versi | int | Nomor versi (1, 2, …) |
| aktif | boolean | Tepat satu `true` per jabatan |
| ikhtisar | text | Ikhtisar / Tugas Jabatan |
| urusanPemerintah | string | Urusan Pemerintah |
| createdAt | datetime | |

#### 4.3.1 StandarDiklat (syarat diklat per jenis)

| Field | Tipe | Keterangan |
|---|---|---|
| standarId | FK → Standar | |
| jenis | enum | `teknis` / `manajerial` / `fungsional` |
| modeKonten | enum | `daftar` / `deskripsi` — tiap jenis memakai salah satu |
| daftar | string[] | bila `daftar`: nama-nama diklat yang dibutuhkan (multi-value) |
| deskripsi | text | bila `deskripsi`: penjelasan jenis diklat yang dibutuhkan |
| kepentingan | enum | Tingkat Kepentingan: `Penting` / `Mutlak` |

#### 4.3.2 StandarSyarat (syarat jabatan)

| Field | Tipe | Keterangan |
|---|---|---|
| standarId | FK → Standar | |
| item | enum | `pengalaman`, `pangkat`, `jenjangPendidikan`, `bidangIlmu`, `predikatSKP` |
| nilai | string | nilai syarat (mis. `Penata Muda`, `S1/D4`, `Baik`) |
| kepentingan | enum | `Penting` / `Mutlak` — `[TBD]` item mana yang memakai (referensi TSV: pendidikan & pengalaman) |

### 4.4 Kompetensi (master, ber-kategori)

Butir kemampuan yang dinilai, dikelompokkan **kategori** (`bidang` / `manajerial` / `360`):

| Kategori | Isi | Didefinisikan di |
|---|---|---|
| `bidang` | 8 kompetensi teknis: Penguasaan regulasi, Teknologi informasi, Konsep surat/naskah dinas, Keterampilan menulis, Ketelitian/detail, Kerapihan bekerja, Kemandirian, Multitasking | per-jabatan (level wajib di Standar) |
| `manajerial` | Berpikir Analitis, Adaptasi terhadap Perubahan, Integritas, Keuletan, Inisiatif, Kerja Sama, Berorientasi Pada Pelayanan, Interaksi Sosial | default per **Kelompok Jabatan**, override per jabatan |
| `360` | (saat ini daftarnya sama dgn manajerial) | default per **Kelompok Jabatan**, override per jabatan; baris master **terpisah** per kategori (duplikasi sengaja agar dapat berevolusi mandiri) |

| Field | Tipe | Keterangan |
|---|---|---|
| id | uuid | PK |
| kategori | enum | `bidang` / `manajerial` / `360` |
| kode | int | urutan dalam kategori |
| nama | string | |

Master `manajerial` & `360` **terpisah**: salinan baris sendiri per kategori,
daftar saat ini identik, dapat berevolusi mandiri.

**Perbedaan instrumen**: instrumen Manajerial menilai perilaku manajerial
langsung oleh penilai; instrumen 360 menilai persepsi dari sudut pandang sekitar (multi-sumber
dalam konsep umum; utk MVP dinilai 1 rater = penilai) dgn item & `nilaiStandard`
terpisah.

Level wajib / ambang dimensi Manajerial & 360: model perbandingan `nilai ASN` vs `nilaiStandard`
per kompetensi; nilai aktual = data runtime.

### 4.5 StandarKompetensi (level wajib per kompetensi bidang per standar)

| Field | Tipe | Keterangan |
|---|---|---|
| standarId | FK → Standar | |
| kompetensiId | FK → Kompetensi | kategori `bidang` |
| levelWajib | enum | Level yang disyaratkan: `KURANG` / `CUKUP` / `BAIK` / `BAIK SEKALI` |

### 4.6 StandarKompetensiOverride (override Manajerial/360 per standar)

Bila standar sebuah jabatan **meng-override** set default kelompoknya (`KelompokKompetensi`,
4.1.1). `nilaiStandard` di sini menggantikan nilai default kelompok untuk kompetensi tsb.

| Field | Tipe | Keterangan |
|---|---|---|
| standarId | FK → Standar | |
| kompetensiId | FK → Kompetensi | kategori `manajerial` / `360` |
| nilaiStandard | float | ambang perbandingan (skala 1–5, desimal diperbolehkan), per kompetensi |

### 4.7 ASN

| Field | Tipe | Keterangan |
|---|---|---|
| id | uuid | PK |
| nip | string | Unik, kunci dari sistem sumber |
| nama | string | |
| pangkat | string | mis. `Penata Muda` |
| golonganRuang | string | mis. `IIIb` |
| jabatanId | FK → Jabatan | Jabatan saat ini (baris impor terakhir) |
| jenisJabatan | string | kategori jabatan (vocab **Kelompok Jabatan**) |
| pendidikanTerakhir | string | mis. `S2`, `S1/D4`, `SMA Sederajat` |
| bidangKeilmuan | string | |
| unitOrganisasi | string | hanya info, tanpa grouping |
| diklatTeknis | string[] | riwayat diklat teknis (terstruktur per jenis) |
| diklatManajerial | string[] | riwayat diklat manajerial (istilah disatukan: "Manajerial") |
| diklatFungsional | string[] | riwayat diklat fungsional |
| pengalamanJabatan | string | |
| kategoriNilaiSKP | enum | `Baik` / `Sangat Baik` / … (diimpor) |
| predikatKinerja | enum | `Sesuai Ekspektasi` / `Diatas Ekspektasi` / … (diimpor) |
| createdAt / updatedAt | datetime | |

Riwayat perpindahan jabatan disimpan di tabel `ASN_JabatanHistory` (asnId, jabatanId, tglBerlaku/importBatchId).

### 4.8 ImportBatch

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

### 4.9 Sesi Penilaian

| Field | Tipe | Keterangan |
|---|---|---|
| id | uuid | |
| nama | string | |
| periode | string | `[TBD]` tahun / semester |
| status | enum | `draft` → `aktif` → `menunggu_finalisasi` → `selesai` `[USULAN]` |
| createdAt / finalizedAt | datetime | |

### 4.10 Penugasan (Sesi × ASN × Penilai)

| Field | Tipe | Keterangan |
|---|---|---|
| id | uuid | |
| sesiId | FK → Sesi | |
| asnId | FK → ASN | |
| penilaiId | FK → Pengguna | Tepat satu penilai per ASN |
| standarSnapshotId | FK → Standar | Versi standar yang dikunci saat penugasan dibuat |
| asnSnapshot | JSON | Salinan field penilaian ASN (diklat per jenis, pangkat/golonganRuang, pendidikanTerakhir, bidangKeilmuan, pengalamanJabatan, kategoriNilaiSKP, predikatKinerja) yang dikunci saat penugasan dibuat |
| status | enum | `belum` → `disubmit` `[USULAN]` |

### 4.11 Penilaian Kompetensi (per penugasan × kompetensi)

Dimensi `bidang` dibandingkan dgn `levelWajib` (skala level 4 tingkat); dimensi `manajerial` & `360`
dibandingkan dgn `nilaiStandard` per kompetensi (pola dua langkah, lihat 4.12.3).

| Field | Tipe | Keterangan |
|---|---|---|
| penugasanId | FK → Penugasan | |
| kompetensiId | FK → Kompetensi | |
| kategori | enum | `bidang` / `manajerial` / `360` (cermin kategori kompetensi) |
| skor | float | nilai input (`manajerial`, `360`): skala 1–5, desimal diperbolehkan; `bidang`: nilai ASN (level `KURANG`/`CUKUP`/`BAIK`/`BAIK SEKALI`) |
| label | enum | label final, otomatis dari perbandingan lalu dapat di-override penilai. `bidang`: `Diatas Standar` / `Sesuai Standar` / `Dibawah Standar -1/-2/-3`; `manajerial`/`360`: `Diatas Standar` / `Sesuai Standar` / `Dibawah Standar`. Plus `something wrong` (status validitas) utk semua |
| nilaiKonversi | float | angka hasil konversi label final (`bidang`: 3/2.5/2/1.5/1/0; `manajerial`/`360`: 4/3/1/0) |

### 4.12 Penilaian Diklat & Syarat (per penugasan × item)

Penilaian **dimensi** **diklat** & **syarat** memakai output **berskala** (bukan ya/tidak).
Skala diklat & syarat sudah ditetapkan (lihat di bawah).

#### 4.12.1 PenilaianDiklat (per penugasan × jenis diklat)

Penilai **membandingkan manual** daftar diklat ASN (diimpor) vs syarat standard per jenis
(`teknis` / `manajerial` / `fungsional`) dan menetapkan **satu label secara subjektif**; tanpa
perhitungan otomatis, tanpa override. Angka diturunkan dari label.

| Field | Tipe | Keterangan |
|---|---|---|
| penugasanId | FK → Penugasan | |
| jenis | enum | `teknis` / `manajerial` / `fungsional` |
| skalaNilai | enum | `Sesuai` / `Relevan` / `Tidak Sesuai` / `something wrong` / `empty` |
| nilaiKonversi | float | angka hasil konversi `skalaNilai` (`Sesuai→4`, `Relevan→3`, `Tidak Sesuai→1`, `something wrong→1`, `empty→0`) |
| catatan | text | opsional |

Catatan: `something wrong` (data tidak sah / tidak dapat dinilai) **ikut else → 1** (tanpa cabang
validitas). `empty` → `0`, diturunkan dari standard yang **kosong** utk jenis tsb — bukan pilihan penilai.

#### 4.12.2 PenilaianSyarat (per penugasan × item syarat)

Label per item: `pengalaman` & `bidangIlmu` **manual** (tanpa override);
`pangkat` & `jenjangPendidikan` **auto + override**; `predikatSKP` **auto penuh tanpa override**.

| Field | Tipe | Keterangan |
|---|---|---|
| penugasanId | FK → Penugasan | |
| item | enum | `pengalaman`, `pangkat`, `jenjangPendidikan`, `bidangIlmu`, `predikatSKP` |
| skalaNilai | enum | per item: `pengalaman`/`bidangIlmu`: `Sesuai`/`Relevan`/`Tidak Sesuai`; `pangkat`/`jenjangPendidikan`: `Lebih Tinggi`/`Sesuai`/`Lebih Rendah`; `predikatSKP`: `Diatas Standar`/`Sesuai Standar`/`Dibawah Standar`; plus `something wrong` (data tidak sah) utk semua item |
| nilaiKonversi | float | angka hasil konversi `skalaNilai` (25/15/5; 30/20/10; 20/15/10; 30/20/10) |
| catatan | text | opsional |

Catatan: `something wrong` (data tidak sah / tidak dapat dinilai) **ikut else → nilai terendah**
(5/10); standard **kosong** utk item juga **ikut else** (bukan 0). Bobot item berbeda; max
skor dimensi Syarat = **130**.

Catatan `predikatSKP`: otomatis penuh (tanpa override), membandingkan `kategoriNilaiSKP` ASN vs
nilai `predikatSKP` standar.

Perhitungan **auto** item syarat (`pangkat` / `jenjangPendidikan` / `predikatSKP`) memakai
**snapshot ASN** penugasan (lihat §4.10) — bukan data ASN live, sehingga hasil tidak berubah bila
data ASN diimpor ulang di tengah sesi. Penilai melihat nilai snapshot tsb di layar saat menilai.

Auto `pangkat` memakai **enum berurutan** `PANGKAT_GOLONGAN_ORDER` (16 pasang pangkat/golongan
`Ia`…`IVd`, sumber `knowledges/pangkat-golonga.txt`, terurut terendah→tertinggi). Nilai ASN
diresolusi **golongan dahulu, lalu nama pangkat** (`asnPangkatIndex`), dibandingkan index-nya
terhadap nilai standar (boleh berupa nama atau golongan). Input dinormalisasi longgar
(huruf besar/kecil, spasi, titik/slash, alias `Tk.I` → `Tingkat I`); nilai tak dikenali →
`something wrong`. Nilai `pangkat` standar diisi dari enum (dropdown saat kelola standar).

Auto `jenjangPendidikan` memakai **enum berurutan** `JENJANG_PENDIDIKAN_ORDER` (jenjang penuh
`SD` → `S3`; `D4` setara `S1`). Input dipilah per token (kode/alias: `SLTP`/`SMP`/`MTs`,
`SLTA`/`SMA`/`SMK`/`MA`, `Sarjana`→`S1`, `Magister`→`S2`, `Doktor`→`S3`); bentuk majemuk seperti
`SLTA/D1/D2/D3` dianggap **level terendah** (syarat minimum); nilai tak dikenali → `something
wrong`. Nilai `jenjangPendidikan` standar diisi dari enum (kode, mis. `S1/D4`).

Urutan `kategoriNilaiSKP` (dipakai utk auto `predikatSKP`):
`Kurang` < `Cukup` < `Baik` < `Sangat Baik` — label `Diatas Standar` bila > nilai standar,
`Sesuai Standar` bila sama, `Dibawah Standar` bila < nilai standar.

### 4.12.3 Skor numerik per dimensi — pola dua langkah

Pola umum setiap item: **produce label → konversi label → angka → jumlah per dimensi**.

1. **Buat label** — salah satu dari:
   - **Perbandingan** nilai input vs standard (Bidang vs `levelWajib`; Manajerial & 360 vs `nilaiStandard` per kompetensi).
   - **Penilaian semantik** langsung oleh penilai (Diklat & Syarat).
2. **Konversi label → angka** lewat tabel per dimensi, lalu **dijumlahkan** menjadi skor dimensi.

Tabel konversi (label → nilai) & contoh per dimensi di `knowledges/scoring-examples/`
(`bidang.txt`, `manajerial.txt`, `360.txt`, `diklat.txt`, `syarat-jabatan.txt`).

**Bidang**:
- Skala level: `KURANG < CUKUP < BAIK < BAIK SEKALI` (nilai ASN & `levelWajib`).
- Label dari selisih peringkat: `Diatas Standar` (selisih > 0) / `Sesuai Standar` (= 0) /
  `Dibawah Standar -1/-2/-3` (selisih −1/−2/−3). Tier **asimetris**.
- Angka: `Diatas→3`, `Sesuai→2.5`, `Dibawah -1→2`, `-2→1.5`, `-3→1`.
- Otomatis dahulu, penilai **menyesuaikan label**. Nilai ASN (level), label final & angka disimpan.

Contoh (Bidang): `Diatas 3 + Sesuai 2.5 + Dibawah -1 2 + Dibawah -1 2 + Dibawah -2 1.5 +
Dibawah -3 1 + override Sesuai→Diatas 3 + something wrong 0` = skor dimensi **15**.

**Manajerial & 360**:
- Label: `Diatas Standar` / `Sesuai Standar` / `Dibawah Standar` — dari `nilai ASN` vs `nilaiStandard`.
- Angka: `Diatas→4`, `Sesuai→3`, `Dibawah→1`.
- `something wrong` = **status validitas** (data tidak sah / tidak dapat dinilai) → `0`, bukan hasil perbandingan.
- Penilai dapat **meng-override label**; angka mengikuti label final. Nilai ASN, label final & angka disimpan.

Contoh (360): `Diatas 4 + Sesuai 3 + Dibawah 1 + something wrong 0 + Diatas 4 + override Sesuai→Diatas 4 + Dibawah 1 + Sesuai 3` = skor dimensi **20**.

**Diklat**:
- Penilai **membandingkan manual** daftar diklat ASN (impor) vs syarat standard per jenis (teknis/manajerial/fungsional), menetapkan satu label **subjektif**; tanpa perhitungan otomatis, tanpa override.
- Label: `Sesuai` / `Relevan` / `Tidak Sesuai`.
- Angka: `Sesuai→4`, `Relevan→3`, `Tidak Sesuai→1`.
- `something wrong` → **1** (ikut else, tanpa cabang validitas); `empty` (standard kosong) → **0**, turunan standar.
- `Tingkat Kepentingan` tidak memengaruhi label per jenis.

Contoh (Diklat): `teknis Sesuai 4 + manajerial Relevan 3 + fungsional empty (standard kosong) 0` = skor dimensi **7**.

**Syarat Jabatan**:
- 5 item, **bobot berbeda**; max skor dimensi **130**.
- **Manual** (semantik, tanpa override): `pengalaman` & `bidangIlmu` → `Sesuai`/`Relevan`/`Tidak Sesuai` → `25/15/5`.
- **Auto + override**: `pangkat` → `Lebih Tinggi`/`Sesuai`/`Lebih Rendah` → `30/20/10`; `jenjangPendidikan` → `20/15/10`.
- **Auto penuh tanpa override**: `predikatSKP` (`kategoriNilaiSKP` vs `predikatSKP`) → `Diatas`/`Sesuai`/`Dibawah Standar` → `30/20/10`.
- `something wrong` → **nilai terendah** (5/10); standard **kosong** → juga **nilai terendah** (bukan 0).

Contoh (Syarat): `pengalaman Sesuai 25 + pangkat Sesuai 20 + pendidikan Lebih Tinggi 20 + bidang Sesuai 25 + predikat Diatas 30` = skor dimensi **120**.

**Potensi Dimensi**:
- 13 item integer (range 0–100): `KB`, `KK`, `MM`, `PK`, `POL`, `TEG`, `PD`, `KD`, `TAAT`, `SE`, `DTS`, `MB`, `ID`.
- Tanpa standar baseline; skor dimensi = **rata-rata langsung** seluruh 13 item (skala 0–100).
- Input manual oleh penilai pada penugasan, atau impor batch CSV oleh Admin.

Contoh (Potensi): 13 item bernilai 80 → skor dimensi **80.0**.

Formula gabungan antar-dimensi → **predikat akhir** `[TBD]`.

### 4.13 Pengguna

| Field | Tipe |
|---|---|
| id | uuid |
| nama | string |
| role | enum: `admin` / `penilai` / `asn` |

`[TBD]` Kaitannya dengan autentikasi nanti.

---

## 5. Alur Utama

### 5.1 Impor ASN (Admin)

1. Admin membuka halaman impor, memilih file **TSV/CSV** (format runtime; detail kolom `[TBD]`).
2. Sistem mem-parse baris → field profil ASN (sesuai §4.7): nip, nama, pangkat, golonganRuang,
   jabatan, jenisJabatan, pendidikanTerakhir, bidangKeilmuan, unitOrganisasi, diklat
   (terstruktur per jenis: teknis / manajerial / fungsional), pengalaman, kategoriNilaiSKP,
   predikatKinerja. **Tanpa blok nilai.**
3. Upsert per NIP; jika jabatan berubah dari catatan terakhir → tulis `ASN_JabatanHistory`.
4. Tampilkan ringkasan: baru / diperbarui / gagal. Buat `ImportBatch`.

> Catatan: hanya master data yang diimpor. Nilai penilaian **tidak pernah** diimpor.
> File Excel (`.xlsx`) hanya dipakai saat pengembangan untuk menentukan struktur halaman/tabel,
> dibaca dengan `read-excel-file` via skrip dev.

### 5.2 Kelola Kelompok Jabatan (Admin)

- Daftar kelompok jabatan beserta set default kompetensi Manajerial & 360.
- `[TBD]` Sejauh mana CRUD kelompok jabatan; set default kompetensi dapat diedit langsung.

### 5.3 Kelola Jabatan (Admin)

- Daftar jabatan (seeded dari nilai unik impor / referensi TSV).
- `[TBD]` Sejauh mana CRUD jabatan; apakah nama diubah manual memengaruhi matching ASN.

### 5.4 Kelola Standar (Admin)

1. Pilih jabatan → buat versi standar baru (atau edit draf).
2. Isi **dimensi Bidang**: level wajib per kompetensi.
3. Isi **dimensi Diklat Kompetensi** (teknis/manajerial/fungsional) & **Syarat Jabatan**
   (pengalaman, pangkat, jenjang pendidikan minimal, bidang ilmu, predikat SKP) — reorganisasi
   dari field standar, bukan data baru.
4. **Dimensi manajerial** & **360** mengambil default dari Kelompok Jabatan; dapat di-override
   pada versi standar ini.
5. Saat aktivasi: versi lain jabatan itu otomatis non-aktif.
6. Versi lama tetap tersimpan (riwayat).

### 5.5 Sesi Penilaian

1. Admin buat sesi (`draft`) → set aktif.
2. Admin tugaskan ASN ke sesi (dan penilai). Saat penugasan dibuat, **snapshot** diambil:
   **standar** aktif jabatan ASN → `standarSnapshotId`, dan **data penilaian ASN** →
   `asnSnapshot` (dikunci; lihat §4.10).
3. Penilai menilai; untuk tiap ASN:
   - **Bidang**: tiap kompetensi → `skor` (nilai ASN level); label & angka dihitung otomatis (bisa disesuaikan penilai).
   - **Manajerial** & **360**: tiap kompetensi → `skor` (1–5); label & angka dihitung otomatis (bisa di-override penilai).
   - **Diklat Kompetensi**: tiap jenis (teknis/manajerial/fungsional) → `skalaNilai` (`Sesuai`/`Relevan`/`Tidak Sesuai`/`empty`); penilai membandingkan riwayat diklat **snapshot ASN** vs syarat standar.
   - **Syarat Jabatan**: tiap item → `skalaNilai` (per item: manual/auto, override per item; predikat auto penuh); auto memakai **snapshot ASN**.
4. Penilai submit penugasannya.
5. Semua penugasan disubmit → sesi masuk `menunggu_finalisasi`.
6. Admin finalisasi → hasil terlihat ASN. Sesi `selesai`.

Catatan: ASN tanpa standar aktif → penugasan diblokir hingga standar aktif.

### 5.6 Melihat Hasil (ASN)

- ASN melihat hasil sesi yang sudah difinalisasi, sesuai peran.

### 5.7 Role Switcher (dev)

- Tanpa login; tombol/link dev untuk berpindah peran guna melihat perbedaan layar.

---

## 6. Matriks Peran × Layar × Aksi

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

## 7. Milestones (Urutan Bangun)

Selesai: 001–006 (arsitektur monorepo, domain & contract, API skeleton + master data,
dashboard & daftar pengguna, web SPA shell + seluruh layar admin/penilai/asn).

Tersisa:

1. **007a Drizzle Schema + Migration** — definisi skema Drizzle untuk seluruh tabel §4,
   koneksi libsql, migrasi; app tetap berjalan di memori.
2. **007b Repository Implementations + Wiring** — ganti repository in-memory dengan implementasi
   Drizzle, seed ke DB, jalankan kembali seluruh acceptance test di DB nyata.

---

## 8. Daftar Pending (TBD)

Belum diputuskan / ditunda ke tahap berikutnya:

- Formula **agregasi akhir** antar-dimensi → **predikat akhir** (termasuk peran `Tingkat Kepentingan`).
- Evolusi instrumen **360** menuju multi-sumber (persepsi rekan/atasan/bawahan) dengan item &
  `nilaiStandard` sendiri yang terpisah dari Manajerial — saat ini daftar identik & dinilai 1 rater (penilai).
- Format persis **file impor ASN** (kolom TSV/CSV, delimiter, urutan) — butuh contoh file nyata.
- **Autentikasi** & pembuatan akun pengguna (penilai/ASN).
- **Periode sesi** (tahun/semester) & kapasitas data (paginasi).
