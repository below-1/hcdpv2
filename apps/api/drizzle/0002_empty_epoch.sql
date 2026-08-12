CREATE INDEX `asn_jabatan_id_idx` ON `asn` (`jabatan_id`);--> statement-breakpoint
CREATE INDEX `asn_jabatan_history_asn_id_idx` ON `asn_jabatan_history` (`asn_id`);--> statement-breakpoint
CREATE INDEX `penugasan_sesi_id_idx` ON `penugasan` (`sesi_id`);--> statement-breakpoint
CREATE INDEX `penugasan_asn_id_idx` ON `penugasan` (`asn_id`);--> statement-breakpoint
CREATE INDEX `penugasan_penilai_id_idx` ON `penugasan` (`penilai_id`);--> statement-breakpoint
CREATE INDEX `standar_jabatan_id_idx` ON `standar` (`jabatan_id`);--> statement-breakpoint
CREATE INDEX `standar_jabatan_aktif_idx` ON `standar` (`jabatan_id`,`aktif`);