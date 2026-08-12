import { sqliteTable, text, integer, real, uniqueIndex, index } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';
import {
	JENIS_DIKLAT,
	ITEM_SYARAT,
	KATEGORI_DEFAULT,
	KATEGORI_KOMPETENSI,
	KATEGORI_NILAI_SKP_ORDER,
	LEVEL_BIDANG_ORDER,
	MODE_KONTEN,
	ROLE_PENGGUNA,
	STATUS_IMPORT_BATCH,
	STATUS_PENUGASAN,
	STATUS_SESI,
	TINGKAT_KEPENTINGAN
} from '@hcdp/domain';
import type {
	AsnSnapshot,
	BobotDimensi,
	LabelKompetensi,
	LevelBidang,
	PotensiItemKey,
	SkalaDiklat,
	SkalaSyarat
} from '@hcdp/domain';

export const kelompokJabatan = sqliteTable('kelompok_jabatan', {
	id: text('id').primaryKey(),
	nama: text('nama').notNull()
});

export const kelompokKompetensi = sqliteTable(
	'kelompok_kompetensi',
	{
		id: text('id').primaryKey(),
		kelompokJabatanId: text('kelompok_jabatan_id')
			.notNull()
			.references(() => kelompokJabatan.id, { onDelete: 'cascade' }),
		kompetensiId: text('kompetensi_id')
			.notNull()
			.references(() => kompetensi.id, { onDelete: 'cascade' }),
		kategori: text('kategori', { enum: [...KATEGORI_DEFAULT] }).notNull(),
		nilaiStandard: real('nilai_standard').notNull()
	},
	(table) => [uniqueIndex('kelompok_kompetensi_kelompok_kompetensi_unique').on(table.kelompokJabatanId, table.kompetensiId)]
);

export const jabatan = sqliteTable('jabatan', {
	id: text('id').primaryKey(),
	kode: text('kode').notNull(),
	nama: text('nama').notNull(),
	kelompokJabatanId: text('kelompok_jabatan_id').references(() => kelompokJabatan.id, {
		onDelete: 'set null'
	}),
	autoCreated: integer('auto_created', { mode: 'boolean' }).notNull().default(false)
});

export const standar = sqliteTable(
	'standar',
	{
		id: text('id').primaryKey(),
		jabatanId: text('jabatan_id')
			.notNull()
			.references(() => jabatan.id, { onDelete: 'cascade' }),
		versi: integer('versi').notNull(),
		aktif: integer('aktif', { mode: 'boolean' }).notNull().default(false),
		ikhtisar: text('ikhtisar'),
		urusanPemerintah: text('urusan_pemerintah'),
		createdAt: text('created_at').notNull()
	},
	(table) => [
		index('standar_jabatan_id_idx').on(table.jabatanId),
		index('standar_jabatan_aktif_idx').on(table.jabatanId, table.aktif)
	]
);

export const standarDiklat = sqliteTable(
	'standar_diklat',
	{
		id: text('id').primaryKey(),
		standarId: text('standar_id')
			.notNull()
			.references(() => standar.id, { onDelete: 'cascade' }),
		jenis: text('jenis', { enum: [...JENIS_DIKLAT] }).notNull(),
		modeKonten: text('mode_konten', { enum: [...MODE_KONTEN] }).notNull(),
		daftar: text('daftar', { mode: 'json' }).$type<string[]>().notNull(),
		deskripsi: text('deskripsi'),
		kepentingan: text('kepentingan', { enum: [...TINGKAT_KEPENTINGAN] }).notNull()
	},
	(table) => [uniqueIndex('standar_diklat_standar_jenis_unique').on(table.standarId, table.jenis)]
);

export const standarSyarat = sqliteTable(
	'standar_syarat',
	{
		id: text('id').primaryKey(),
		standarId: text('standar_id')
			.notNull()
			.references(() => standar.id, { onDelete: 'cascade' }),
		item: text('item', { enum: [...ITEM_SYARAT] }).notNull(),
		nilai: text('nilai').notNull(),
		kepentingan: text('kepentingan', { enum: [...TINGKAT_KEPENTINGAN] }).notNull()
	},
	(table) => [uniqueIndex('standar_syarat_standar_item_unique').on(table.standarId, table.item)]
);

export const kompetensi = sqliteTable('kompetensi', {
	id: text('id').primaryKey(),
	kategori: text('kategori', { enum: [...KATEGORI_KOMPETENSI] }).notNull(),
	kode: integer('kode').notNull(),
	nama: text('nama').notNull()
});

export const standarKompetensi = sqliteTable(
	'standar_kompetensi',
	{
		id: text('id').primaryKey(),
		standarId: text('standar_id')
			.notNull()
			.references(() => standar.id, { onDelete: 'cascade' }),
		kompetensiId: text('kompetensi_id')
			.notNull()
			.references(() => kompetensi.id, { onDelete: 'cascade' }),
		levelWajib: text('level_wajib', { enum: [...LEVEL_BIDANG_ORDER] }).notNull()
	},
	(table) => [uniqueIndex('standar_kompetensi_standar_kompetensi_unique').on(table.standarId, table.kompetensiId)]
);

export const standarKompetensiOverride = sqliteTable(
	'standar_kompetensi_override',
	{
		id: text('id').primaryKey(),
		standarId: text('standar_id')
			.notNull()
			.references(() => standar.id, { onDelete: 'cascade' }),
		kompetensiId: text('kompetensi_id')
			.notNull()
			.references(() => kompetensi.id, { onDelete: 'cascade' }),
		kategori: text('kategori', { enum: [...KATEGORI_DEFAULT] }).notNull(),
		nilaiStandard: real('nilai_standard').notNull()
	},
	(table) => [uniqueIndex('standar_kompetensi_override_standar_kompetensi_unique').on(table.standarId, table.kompetensiId)]
);

export const asn = sqliteTable(
	'asn',
	{
		id: text('id').primaryKey(),
		nip: text('nip').notNull().unique(),
		nama: text('nama').notNull(),
		pangkat: text('pangkat'),
		golonganRuang: text('golongan_ruang'),
		jabatanId: text('jabatan_id').references(() => jabatan.id, { onDelete: 'set null' }),
		jenisJabatan: text('jenis_jabatan'),
		pendidikanTerakhir: text('pendidikan_terakhir'),
		bidangKeilmuan: text('bidang_keilmuan'),
		unitOrganisasi: text('unit_organisasi'),
		diklatTeknis: text('diklat_teknis', { mode: 'json' }).$type<string[]>().notNull(),
		diklatManajerial: text('diklat_manajerial', { mode: 'json' }).$type<string[]>().notNull(),
		diklatFungsional: text('diklat_fungsional', { mode: 'json' }).$type<string[]>().notNull(),
		pengalamanJabatan: text('pengalaman_jabatan'),
		kategoriNilaiSKP: text('kategori_nilai_skp', { enum: [...KATEGORI_NILAI_SKP_ORDER] }),
		predikatKinerja: text('predikat_kinerja'),
		createdAt: text('created_at').notNull(),
		updatedAt: text('updated_at').notNull()
	},
	(table) => [index('asn_jabatan_id_idx').on(table.jabatanId)]
);

export const asnJabatanHistory = sqliteTable(
	'asn_jabatan_history',
	{
		id: text('id').primaryKey(),
		asnId: text('asn_id')
			.notNull()
			.references(() => asn.id, { onDelete: 'cascade' }),
		jabatanId: text('jabatan_id')
			.notNull()
			.references(() => jabatan.id, { onDelete: 'cascade' }),
		tglBerlaku: text('tgl_berlaku').notNull(),
		importBatchId: text('import_batch_id').references(() => importBatch.id, {
			onDelete: 'set null'
		})
	},
	(table) => [index('asn_jabatan_history_asn_id_idx').on(table.asnId)]
);

export const importBatch = sqliteTable('import_batch', {
	id: text('id').primaryKey(),
	fileNama: text('file_nama').notNull(),
	fileTanggal: text('file_tanggal').notNull(),
	jumlahBaris: integer('jumlah_baris').notNull(),
	jumlahAsnBaru: integer('jumlah_asn_baru').notNull(),
	jumlahAsnDiupdate: integer('jumlah_asn_diupdate').notNull(),
	jumlahGagal: integer('jumlah_gagal').notNull(),
	status: text('status', { enum: [...STATUS_IMPORT_BATCH] }).notNull()
});

export const sesi = sqliteTable('sesi', {
	id: text('id').primaryKey(),
	nama: text('nama').notNull(),
	periode: text('periode'),
	status: text('status', { enum: [...STATUS_SESI] }).notNull().default('draft'),
	createdAt: text('created_at').notNull(),
	finalizedAt: text('finalized_at'),
	bobotDimensi: text('bobot_dimensi', { mode: 'json' }).$type<BobotDimensi | null>()
});

export const penugasan = sqliteTable(
	'penugasan',
	{
		id: text('id').primaryKey(),
		sesiId: text('sesi_id')
			.notNull()
			.references(() => sesi.id, { onDelete: 'cascade' }),
		asnId: text('asn_id')
			.notNull()
			.references(() => asn.id, { onDelete: 'cascade' }),
		penilaiId: text('penilai_id')
			.notNull()
			.references(() => pengguna.id, { onDelete: 'restrict' }),
		standarSnapshotId: text('standar_snapshot_id')
			.notNull()
			.references(() => standar.id, { onDelete: 'restrict' }),
		asnSnapshot: text('asn_snapshot', { mode: 'json' }).$type<AsnSnapshot>().notNull(),
		status: text('status', { enum: [...STATUS_PENUGASAN] }).notNull().default('belum'),
		inputLocked: integer('input_locked', { mode: 'boolean' }).notNull().default(false)
	},
	(table) => [
		index('penugasan_sesi_id_idx').on(table.sesiId),
		index('penugasan_asn_id_idx').on(table.asnId),
		index('penugasan_penilai_id_idx').on(table.penilaiId)
	]
);

export const penilaianKompetensi = sqliteTable(
	'penilaian_kompetensi',
	{
		id: text('id').primaryKey(),
		penugasanId: text('penugasan_id')
			.notNull()
			.references(() => penugasan.id, { onDelete: 'cascade' }),
		kompetensiId: text('kompetensi_id')
			.notNull()
			.references(() => kompetensi.id, { onDelete: 'cascade' }),
		kategori: text('kategori', { enum: [...KATEGORI_KOMPETENSI] }).notNull(),
		skor: text('skor', { mode: 'json' }).$type<number | LevelBidang | null>(),
		label: text('label').$type<LabelKompetensi | null>(),
		nilaiKonversi: real('nilai_konversi'),
		alasan: text('alasan'),
		deskripsi: text('deskripsi')
	},
	(table) => [uniqueIndex('penilaian_kompetensi_penugasan_kompetensi_unique').on(table.penugasanId, table.kompetensiId, table.kategori)]
);

export const penilaianDiklat = sqliteTable(
	'penilaian_diklat',
	{
		id: text('id').primaryKey(),
		penugasanId: text('penugasan_id')
			.notNull()
			.references(() => penugasan.id, { onDelete: 'cascade' }),
		jenis: text('jenis', { enum: [...JENIS_DIKLAT] }).notNull(),
		skalaNilai: text('skala_nilai').$type<SkalaDiklat | null>(),
		nilaiKonversi: real('nilai_konversi'),
		catatan: text('catatan'),
		deskripsi: text('deskripsi')
	},
	(table) => [uniqueIndex('penilaian_diklat_penugasan_jenis_unique').on(table.penugasanId, table.jenis)]
);

export const penilaianSyarat = sqliteTable(
	'penilaian_syarat',
	{
		id: text('id').primaryKey(),
		penugasanId: text('penugasan_id')
			.notNull()
			.references(() => penugasan.id, { onDelete: 'cascade' }),
		item: text('item', { enum: [...ITEM_SYARAT] }).notNull(),
		skalaNilai: text('skala_nilai').$type<SkalaSyarat | null>(),
		nilaiKonversi: real('nilai_konversi'),
		catatan: text('catatan'),
		deskripsi: text('deskripsi')
	},
	(table) => [uniqueIndex('penilaian_syarat_penugasan_item_unique').on(table.penugasanId, table.item)]
);

export const penilaianPotensi = sqliteTable(
	'penilaian_potensi',
	{
		id: text('id').primaryKey(),
		penugasanId: text('penugasan_id')
			.notNull()
			.references(() => penugasan.id, { onDelete: 'cascade' }),
		items: text('items', { mode: 'json' }).$type<Record<PotensiItemKey, number>>().notNull(),
		skor: real('skor').notNull()
	},
	(table) => [uniqueIndex('penilaian_potensi_penugasan_id_unique').on(table.penugasanId)]
);

export const pengguna = sqliteTable('pengguna', {
	id: text('id').primaryKey(),
	nama: text('nama').notNull(),
	role: text('role', { enum: [...ROLE_PENGGUNA] }).notNull()
});

export const kelompokJabatanRelations = relations(kelompokJabatan, ({ many }) => ({
	kompetensiDefault: many(kelompokKompetensi),
	jabatan: many(jabatan)
}));

export const kelompokKompetensiRelations = relations(kelompokKompetensi, ({ one }) => ({
	kelompokJabatan: one(kelompokJabatan, {
		fields: [kelompokKompetensi.kelompokJabatanId],
		references: [kelompokJabatan.id]
	}),
	kompetensi: one(kompetensi, {
		fields: [kelompokKompetensi.kompetensiId],
		references: [kompetensi.id]
	})
}));

export const jabatanRelations = relations(jabatan, ({ one, many }) => ({
	kelompokJabatan: one(kelompokJabatan, {
		fields: [jabatan.kelompokJabatanId],
		references: [kelompokJabatan.id]
	}),
	standar: many(standar),
	asn: many(asn)
}));

export const standarRelations = relations(standar, ({ one, many }) => ({
	jabatan: one(jabatan, {
		fields: [standar.jabatanId],
		references: [jabatan.id]
	}),
	bidangs: many(standarKompetensi),
	diklats: many(standarDiklat),
	syarats: many(standarSyarat),
	overrides: many(standarKompetensiOverride)
}));

export const standarDiklatRelations = relations(standarDiklat, ({ one }) => ({
	standar: one(standar, {
		fields: [standarDiklat.standarId],
		references: [standar.id]
	})
}));

export const standarSyaratRelations = relations(standarSyarat, ({ one }) => ({
	standar: one(standar, {
		fields: [standarSyarat.standarId],
		references: [standar.id]
	})
}));

export const standarKompetensiRelations = relations(standarKompetensi, ({ one }) => ({
	standar: one(standar, {
		fields: [standarKompetensi.standarId],
		references: [standar.id]
	}),
	kompetensi: one(kompetensi, {
		fields: [standarKompetensi.kompetensiId],
		references: [kompetensi.id]
	})
}));

export const standarKompetensiOverrideRelations = relations(standarKompetensiOverride, ({ one }) => ({
	standar: one(standar, {
		fields: [standarKompetensiOverride.standarId],
		references: [standar.id]
	}),
	kompetensi: one(kompetensi, {
		fields: [standarKompetensiOverride.kompetensiId],
		references: [kompetensi.id]
	})
}));

export const kompetensiRelations = relations(kompetensi, ({ many }) => ({
	kelompokDefault: many(kelompokKompetensi),
	standarKompetensi: many(standarKompetensi),
	standarOverride: many(standarKompetensiOverride)
}));

export const asnRelations = relations(asn, ({ one, many }) => ({
	jabatan: one(jabatan, {
		fields: [asn.jabatanId],
		references: [jabatan.id]
	}),
	jabatanHistory: many(asnJabatanHistory),
	penugasan: many(penugasan)
}));

export const asnJabatanHistoryRelations = relations(asnJabatanHistory, ({ one }) => ({
	asn: one(asn, {
		fields: [asnJabatanHistory.asnId],
		references: [asn.id]
	}),
	jabatan: one(jabatan, {
		fields: [asnJabatanHistory.jabatanId],
		references: [jabatan.id]
	}),
	importBatch: one(importBatch, {
		fields: [asnJabatanHistory.importBatchId],
		references: [importBatch.id]
	})
}));

export const importBatchRelations = relations(importBatch, ({ many }) => ({
	jabatanHistory: many(asnJabatanHistory)
}));

export const sesiRelations = relations(sesi, ({ many }) => ({
	penugasan: many(penugasan)
}));

export const penugasanRelations = relations(penugasan, ({ one, many }) => ({
	sesi: one(sesi, {
		fields: [penugasan.sesiId],
		references: [sesi.id]
	}),
	asn: one(asn, {
		fields: [penugasan.asnId],
		references: [asn.id]
	}),
	penilai: one(pengguna, {
		fields: [penugasan.penilaiId],
		references: [pengguna.id]
	}),
	standarSnapshot: one(standar, {
		fields: [penugasan.standarSnapshotId],
		references: [standar.id]
	}),
	penilaianKompetensi: many(penilaianKompetensi),
	penilaianDiklat: many(penilaianDiklat),
	penilaianSyarat: many(penilaianSyarat),
	penilaianPotensi: one(penilaianPotensi, {
		fields: [penugasan.id],
		references: [penilaianPotensi.penugasanId]
	})
}));

export const penilaianKompetensiRelations = relations(penilaianKompetensi, ({ one }) => ({
	penugasan: one(penugasan, {
		fields: [penilaianKompetensi.penugasanId],
		references: [penugasan.id]
	}),
	kompetensi: one(kompetensi, {
		fields: [penilaianKompetensi.kompetensiId],
		references: [kompetensi.id]
	})
}));

export const penilaianDiklatRelations = relations(penilaianDiklat, ({ one }) => ({
	penugasan: one(penugasan, {
		fields: [penilaianDiklat.penugasanId],
		references: [penugasan.id]
	})
}));

export const penilaianSyaratRelations = relations(penilaianSyarat, ({ one }) => ({
	penugasan: one(penugasan, {
		fields: [penilaianSyarat.penugasanId],
		references: [penugasan.id]
	})
}));

export const penilaianPotensiRelations = relations(penilaianPotensi, ({ one }) => ({
	penugasan: one(penugasan, {
		fields: [penilaianPotensi.penugasanId],
		references: [penugasan.id]
	})
}));

export const penggunaRelations = relations(pengguna, ({ many }) => ({
	penugasan: many(penugasan)
}));
