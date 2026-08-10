CREATE UNIQUE INDEX `kelompok_kompetensi_kelompok_kompetensi_unique` ON `kelompok_kompetensi` (`kelompok_jabatan_id`,`kompetensi_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `penilaian_diklat_penugasan_jenis_unique` ON `penilaian_diklat` (`penugasan_id`,`jenis`);--> statement-breakpoint
CREATE UNIQUE INDEX `penilaian_kompetensi_penugasan_kompetensi_unique` ON `penilaian_kompetensi` (`penugasan_id`,`kompetensi_id`,`kategori`);--> statement-breakpoint
CREATE UNIQUE INDEX `penilaian_syarat_penugasan_item_unique` ON `penilaian_syarat` (`penugasan_id`,`item`);--> statement-breakpoint
CREATE UNIQUE INDEX `standar_diklat_standar_jenis_unique` ON `standar_diklat` (`standar_id`,`jenis`);--> statement-breakpoint
CREATE UNIQUE INDEX `standar_kompetensi_standar_kompetensi_unique` ON `standar_kompetensi` (`standar_id`,`kompetensi_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `standar_kompetensi_override_standar_kompetensi_unique` ON `standar_kompetensi_override` (`standar_id`,`kompetensi_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `standar_syarat_standar_item_unique` ON `standar_syarat` (`standar_id`,`item`);