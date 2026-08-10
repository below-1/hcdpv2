CREATE TABLE `asn` (
	`id` text PRIMARY KEY NOT NULL,
	`nip` text NOT NULL,
	`nama` text NOT NULL,
	`pangkat` text,
	`golongan_ruang` text,
	`jabatan_id` text,
	`jenis_jabatan` text,
	`pendidikan_terakhir` text,
	`bidang_keilmuan` text,
	`unit_organisasi` text,
	`diklat_teknis` text NOT NULL,
	`diklat_manajerial` text NOT NULL,
	`diklat_fungsional` text NOT NULL,
	`pengalaman_jabatan` text,
	`kategori_nilai_skp` text,
	`predikat_kinerja` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`jabatan_id`) REFERENCES `jabatan`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `asn_nip_unique` ON `asn` (`nip`);--> statement-breakpoint
CREATE TABLE `asn_jabatan_history` (
	`id` text PRIMARY KEY NOT NULL,
	`asn_id` text NOT NULL,
	`jabatan_id` text NOT NULL,
	`tgl_berlaku` text NOT NULL,
	`import_batch_id` text,
	FOREIGN KEY (`asn_id`) REFERENCES `asn`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`jabatan_id`) REFERENCES `jabatan`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`import_batch_id`) REFERENCES `import_batch`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE TABLE `import_batch` (
	`id` text PRIMARY KEY NOT NULL,
	`file_nama` text NOT NULL,
	`file_tanggal` text NOT NULL,
	`jumlah_baris` integer NOT NULL,
	`jumlah_asn_baru` integer NOT NULL,
	`jumlah_asn_diupdate` integer NOT NULL,
	`jumlah_gagal` integer NOT NULL,
	`status` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `jabatan` (
	`id` text PRIMARY KEY NOT NULL,
	`kode` text NOT NULL,
	`nama` text NOT NULL,
	`kelompok_jabatan_id` text,
	`auto_created` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`kelompok_jabatan_id`) REFERENCES `kelompok_jabatan`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE TABLE `kelompok_jabatan` (
	`id` text PRIMARY KEY NOT NULL,
	`nama` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `kelompok_kompetensi` (
	`id` text PRIMARY KEY NOT NULL,
	`kelompok_jabatan_id` text NOT NULL,
	`kompetensi_id` text NOT NULL,
	`kategori` text NOT NULL,
	`nilai_standard` real NOT NULL,
	FOREIGN KEY (`kelompok_jabatan_id`) REFERENCES `kelompok_jabatan`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`kompetensi_id`) REFERENCES `kompetensi`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `kompetensi` (
	`id` text PRIMARY KEY NOT NULL,
	`kategori` text NOT NULL,
	`kode` integer NOT NULL,
	`nama` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `pengguna` (
	`id` text PRIMARY KEY NOT NULL,
	`nama` text NOT NULL,
	`role` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `penilaian_diklat` (
	`id` text PRIMARY KEY NOT NULL,
	`penugasan_id` text NOT NULL,
	`jenis` text NOT NULL,
	`skala_nilai` text,
	`nilai_konversi` real,
	`catatan` text,
	`deskripsi` text,
	FOREIGN KEY (`penugasan_id`) REFERENCES `penugasan`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `penilaian_kompetensi` (
	`id` text PRIMARY KEY NOT NULL,
	`penugasan_id` text NOT NULL,
	`kompetensi_id` text NOT NULL,
	`kategori` text NOT NULL,
	`skor` text,
	`label` text,
	`nilai_konversi` real,
	`alasan` text,
	`deskripsi` text,
	FOREIGN KEY (`penugasan_id`) REFERENCES `penugasan`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`kompetensi_id`) REFERENCES `kompetensi`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `penilaian_potensi` (
	`id` text PRIMARY KEY NOT NULL,
	`penugasan_id` text NOT NULL,
	`items` text NOT NULL,
	`skor` real NOT NULL,
	FOREIGN KEY (`penugasan_id`) REFERENCES `penugasan`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `penilaian_potensi_penugasan_id_unique` ON `penilaian_potensi` (`penugasan_id`);--> statement-breakpoint
CREATE TABLE `penilaian_syarat` (
	`id` text PRIMARY KEY NOT NULL,
	`penugasan_id` text NOT NULL,
	`item` text NOT NULL,
	`skala_nilai` text,
	`nilai_konversi` real,
	`catatan` text,
	`deskripsi` text,
	FOREIGN KEY (`penugasan_id`) REFERENCES `penugasan`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `penugasan` (
	`id` text PRIMARY KEY NOT NULL,
	`sesi_id` text NOT NULL,
	`asn_id` text NOT NULL,
	`penilai_id` text NOT NULL,
	`standar_snapshot_id` text NOT NULL,
	`asn_snapshot` text NOT NULL,
	`status` text DEFAULT 'belum' NOT NULL,
	`input_locked` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`sesi_id`) REFERENCES `sesi`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`asn_id`) REFERENCES `asn`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`penilai_id`) REFERENCES `pengguna`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`standar_snapshot_id`) REFERENCES `standar`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE TABLE `sesi` (
	`id` text PRIMARY KEY NOT NULL,
	`nama` text NOT NULL,
	`periode` text,
	`status` text DEFAULT 'draft' NOT NULL,
	`created_at` text NOT NULL,
	`finalized_at` text,
	`bobot_dimensi` text
);
--> statement-breakpoint
CREATE TABLE `standar` (
	`id` text PRIMARY KEY NOT NULL,
	`jabatan_id` text NOT NULL,
	`versi` integer NOT NULL,
	`aktif` integer DEFAULT false NOT NULL,
	`ikhtisar` text,
	`urusan_pemerintah` text,
	`created_at` text NOT NULL,
	FOREIGN KEY (`jabatan_id`) REFERENCES `jabatan`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `standar_diklat` (
	`id` text PRIMARY KEY NOT NULL,
	`standar_id` text NOT NULL,
	`jenis` text NOT NULL,
	`mode_konten` text NOT NULL,
	`daftar` text NOT NULL,
	`deskripsi` text,
	`kepentingan` text NOT NULL,
	FOREIGN KEY (`standar_id`) REFERENCES `standar`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `standar_kompetensi` (
	`id` text PRIMARY KEY NOT NULL,
	`standar_id` text NOT NULL,
	`kompetensi_id` text NOT NULL,
	`level_wajib` text NOT NULL,
	FOREIGN KEY (`standar_id`) REFERENCES `standar`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`kompetensi_id`) REFERENCES `kompetensi`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `standar_kompetensi_override` (
	`id` text PRIMARY KEY NOT NULL,
	`standar_id` text NOT NULL,
	`kompetensi_id` text NOT NULL,
	`kategori` text NOT NULL,
	`nilai_standard` real NOT NULL,
	FOREIGN KEY (`standar_id`) REFERENCES `standar`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`kompetensi_id`) REFERENCES `kompetensi`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `standar_syarat` (
	`id` text PRIMARY KEY NOT NULL,
	`standar_id` text NOT NULL,
	`item` text NOT NULL,
	`nilai` text NOT NULL,
	`kepentingan` text NOT NULL,
	FOREIGN KEY (`standar_id`) REFERENCES `standar`(`id`) ON UPDATE no action ON DELETE cascade
);
