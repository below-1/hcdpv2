import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import { and, eq, inArray, sql } from 'drizzle-orm';
import type {
	ASN,
	ASN_JabatanHistory,
	ImportBatch,
	Jabatan,
	KelompokJabatan,
	KelompokKompetensi,
	Kompetensi,
	Pengguna,
	PenilaianDiklat,
	PenilaianKompetensi,
	PenilaianPotensi,
	PenilaianSyarat,
	Penugasan,
	Sesi,
	Standar,
	StandarDiklat,
	StandarKompetensi,
	StandarKompetensiOverride,
	StandarSyarat
} from '@hcdp/domain';
import type { KategoriKompetensi, PotensiItemKey, RolePengguna } from '@hcdp/domain';
import { DEFAULT_BOBOT_DIMENSI, scorePotensi } from '@hcdp/domain';
import { notFound } from '../../boundary/errors';
import type {
	ASNRepo,
	ImportBatchRepo,
	JabatanRepo,
	KelompokJabatanRepo,
	KompetensiRepo,
	PenggunaRepo,
	PenilaianRepo,
	PenugasanRepo,
	Repositories,
	SesiRepo,
	StandarRepo
} from '../../boundary/ports';
import * as s from '../../db/schema';

type Db = {
	select: LibSQLDatabase<typeof s>['select'];
	insert: LibSQLDatabase<typeof s>['insert'];
	update: LibSQLDatabase<typeof s>['update'];
	delete: LibSQLDatabase<typeof s>['delete'];
	transaction: LibSQLDatabase<typeof s>['transaction'];
};

function normalizeNama(nama: string): string {
	return nama.trim().toLowerCase().replace(/\s+/g, ' ');
}

function groupBy<T, K extends string>(items: T[], key: (item: T) => K): Map<K, T[]> {
	const map = new Map<K, T[]>();
	for (const item of items) {
		const k = key(item);
		const list = map.get(k) ?? [];
		list.push(item);
		map.set(k, list);
	}
	return map;
}

async function standarWithChildren(db: Db, standarRows: typeof s.standar.$inferSelect[]): Promise<Standar[]> {
	if (standarRows.length === 0) return [];
	const ids = standarRows.map((r) => r.id);
	const [bidangs, diklats, syarats, overrides] = await Promise.all([
		db.select().from(s.standarKompetensi).where(inArray(s.standarKompetensi.standarId, ids)),
		db.select().from(s.standarDiklat).where(inArray(s.standarDiklat.standarId, ids)),
		db.select().from(s.standarSyarat).where(inArray(s.standarSyarat.standarId, ids)),
		db.select().from(s.standarKompetensiOverride).where(inArray(s.standarKompetensiOverride.standarId, ids))
	]);
	const bidangMap = groupBy(bidangs, (r) => r.standarId);
	const diklatMap = groupBy(diklats, (r) => r.standarId);
	const syaratMap = groupBy(syarats, (r) => r.standarId);
	const overrideMap = groupBy(overrides, (r) => r.standarId);
	return standarRows.map((r) => ({
		id: r.id,
		jabatanId: r.jabatanId,
		versi: r.versi,
		aktif: r.aktif,
		ikhtisar: r.ikhtisar,
		urusanPemerintah: r.urusanPemerintah,
		createdAt: r.createdAt,
		bidangs: (bidangMap.get(r.id) ?? []).map<StandarKompetensi>((b) => ({
			id: b.id,
			standarId: b.standarId,
			kompetensiId: b.kompetensiId,
			levelWajib: b.levelWajib
		})),
		diklats: (diklatMap.get(r.id) ?? []).map<StandarDiklat>((d) => ({
			id: d.id,
			standarId: d.standarId,
			jenis: d.jenis,
			modeKonten: d.modeKonten,
			daftar: d.daftar,
			deskripsi: d.deskripsi,
			kepentingan: d.kepentingan
		})),
		syarats: (syaratMap.get(r.id) ?? []).map<StandarSyarat>((sy) => ({
			id: sy.id,
			standarId: sy.standarId,
			item: sy.item,
			nilai: sy.nilai,
			kepentingan: sy.kepentingan
		})),
		overrides: (overrideMap.get(r.id) ?? []).map<StandarKompetensiOverride>((o) => ({
			id: o.id,
			standarId: o.standarId,
			kompetensiId: o.kompetensiId,
			kategori: o.kategori,
			nilaiStandard: o.nilaiStandard
		}))
	}));
}

async function insertStandar(db: Db, standar: Standar): Promise<Standar> {
	await db.insert(s.standar).values({
		id: standar.id,
		jabatanId: standar.jabatanId,
		versi: standar.versi,
		aktif: standar.aktif,
		ikhtisar: standar.ikhtisar,
		urusanPemerintah: standar.urusanPemerintah,
		createdAt: standar.createdAt
	});
	if (standar.bidangs.length > 0) {
		await db.insert(s.standarKompetensi).values(
			standar.bidangs.map((b) => ({ id: b.id, standarId: b.standarId, kompetensiId: b.kompetensiId, levelWajib: b.levelWajib }))
		);
	}
	if (standar.diklats.length > 0) {
		await db.insert(s.standarDiklat).values(
			standar.diklats.map((d) => ({
				id: d.id,
				standarId: d.standarId,
				jenis: d.jenis,
				modeKonten: d.modeKonten,
				daftar: d.daftar,
				deskripsi: d.deskripsi,
				kepentingan: d.kepentingan
			}))
		);
	}
	if (standar.syarats.length > 0) {
		await db.insert(s.standarSyarat).values(
			standar.syarats.map((sy) => ({ id: sy.id, standarId: sy.standarId, item: sy.item, nilai: sy.nilai, kepentingan: sy.kepentingan }))
		);
	}
	if (standar.overrides.length > 0) {
		await db.insert(s.standarKompetensiOverride).values(
			standar.overrides.map((o) => ({
				id: o.id,
				standarId: o.standarId,
				kompetensiId: o.kompetensiId,
				kategori: o.kategori,
				nilaiStandard: o.nilaiStandard
			}))
		);
	}
	return standar;
}

async function replaceStandarChildren(db: Db, standarId: string, patches: Partial<Standar>): Promise<void> {
	await db.transaction(async (tx) => {
		if (patches.bidangs) {
			await tx.delete(s.standarKompetensi).where(eq(s.standarKompetensi.standarId, standarId));
			if (patches.bidangs.length > 0) {
				await tx.insert(s.standarKompetensi).values(
					patches.bidangs.map((b) => ({ id: b.id, standarId: b.standarId, kompetensiId: b.kompetensiId, levelWajib: b.levelWajib }))
				);
			}
		}
		if (patches.diklats) {
			await tx.delete(s.standarDiklat).where(eq(s.standarDiklat.standarId, standarId));
			if (patches.diklats.length > 0) {
				await tx.insert(s.standarDiklat).values(
					patches.diklats.map((d) => ({
						id: d.id,
						standarId: d.standarId,
						jenis: d.jenis,
						modeKonten: d.modeKonten,
						daftar: d.daftar,
						deskripsi: d.deskripsi,
						kepentingan: d.kepentingan
					}))
				);
			}
		}
		if (patches.syarats) {
			await tx.delete(s.standarSyarat).where(eq(s.standarSyarat.standarId, standarId));
			if (patches.syarats.length > 0) {
				await tx.insert(s.standarSyarat).values(
					patches.syarats.map((sy) => ({
						id: sy.id,
						standarId: sy.standarId,
						item: sy.item,
						nilai: sy.nilai,
						kepentingan: sy.kepentingan
					}))
				);
			}
		}
		if (patches.overrides) {
			await tx.delete(s.standarKompetensiOverride).where(eq(s.standarKompetensiOverride.standarId, standarId));
			if (patches.overrides.length > 0) {
				await tx.insert(s.standarKompetensiOverride).values(
					patches.overrides.map((o) => ({
						id: o.id,
						standarId: o.standarId,
						kompetensiId: o.kompetensiId,
						kategori: o.kategori,
						nilaiStandard: o.nilaiStandard
					}))
				);
			}
		}
	});
}

export class DrizzleKompetensiRepo implements KompetensiRepo {
	constructor(private readonly db: Db) {}

	async list(): Promise<Kompetensi[]> {
		const rows = await this.db.select().from(s.kompetensi).orderBy(s.kompetensi.kode);
		return rows.map((r) => ({ id: r.id, kategori: r.kategori, kode: r.kode, nama: r.nama }));
	}

	async listByKategori(kategori: KategoriKompetensi): Promise<Kompetensi[]> {
		const rows = await this.db.select().from(s.kompetensi).where(eq(s.kompetensi.kategori, kategori));
		return rows.map((r) => ({ id: r.id, kategori: r.kategori, kode: r.kode, nama: r.nama }));
	}

	async get(id: string): Promise<Kompetensi> {
		const rows = await this.db.select().from(s.kompetensi).where(eq(s.kompetensi.id, id));
		const row = rows[0];
		if (!row) throw notFound(`Kompetensi ${id} tidak ditemukan`);
		return { id: row.id, kategori: row.kategori, kode: row.kode, nama: row.nama };
	}
}

export class DrizzleKelompokJabatanRepo implements KelompokJabatanRepo {
	constructor(private readonly db: Db) {}

	private async withDefaults(rows: typeof s.kelompokJabatan.$inferSelect[]): Promise<KelompokJabatan[]> {
		if (rows.length === 0) return [];
		const ids = rows.map((r) => r.id);
		const defaults = await this.db.select().from(s.kelompokKompetensi).where(inArray(s.kelompokKompetensi.kelompokJabatanId, ids));
		const byKelompok = groupBy(defaults, (r) => r.kelompokJabatanId);
		return rows.map((r) => ({
			id: r.id,
			nama: r.nama,
			defaultKompetensi: (byKelompok.get(r.id) ?? []).map<KelompokKompetensi>((k) => ({
				id: k.id,
				kelompokJabatanId: k.kelompokJabatanId,
				kompetensiId: k.kompetensiId,
				kategori: k.kategori,
				nilaiStandard: k.nilaiStandard
			}))
		}));
	}

	async list(): Promise<KelompokJabatan[]> {
		const rows = await this.db.select().from(s.kelompokJabatan);
		return this.withDefaults(rows);
	}

	async get(id: string): Promise<KelompokJabatan> {
		const rows = await this.db.select().from(s.kelompokJabatan).where(eq(s.kelompokJabatan.id, id));
		if (!rows[0]) throw notFound(`Kelompok jabatan ${id} tidak ditemukan`);
		return (await this.withDefaults(rows))[0];
	}

	async create(input: { nama: string }): Promise<KelompokJabatan> {
		const id = crypto.randomUUID();
		await this.db.insert(s.kelompokJabatan).values({ id, nama: input.nama });
		return { id, nama: input.nama, defaultKompetensi: [] };
	}

	async update(id: string, input: { nama: string }): Promise<KelompokJabatan> {
		const existing = await this.get(id);
		await this.db.update(s.kelompokJabatan).set({ nama: input.nama }).where(eq(s.kelompokJabatan.id, id));
		return { ...existing, nama: input.nama };
	}

	async delete(id: string): Promise<void> {
		await this.get(id);
		await this.db.delete(s.kelompokJabatan).where(eq(s.kelompokJabatan.id, id));
	}

	async setDefaultKompetensi(id: string, kompetensi: KelompokKompetensi[]): Promise<KelompokJabatan> {
		await this.get(id);
		const rows = kompetensi.map((k) => ({
			id: k.id ?? crypto.randomUUID(),
			kelompokJabatanId: k.kelompokJabatanId ?? id,
			kompetensiId: k.kompetensiId,
			kategori: k.kategori,
			nilaiStandard: k.nilaiStandard
		}));
		await this.db.transaction(async (tx) => {
			await tx.delete(s.kelompokKompetensi).where(eq(s.kelompokKompetensi.kelompokJabatanId, id));
			if (rows.length > 0) {
				await tx.insert(s.kelompokKompetensi).values(rows);
			}
		});
		return { id, nama: (await this.get(id)).nama, defaultKompetensi: kompetensi.map((k, i) => ({ ...k, id: rows[i].id, kelompokJabatanId: id })) };
	}
}

export class DrizzleJabatanRepo implements JabatanRepo {
	constructor(private readonly db: Db) {}

	async list(filter?: { autoCreated?: boolean }): Promise<Jabatan[]> {
		const rows =
			filter?.autoCreated !== undefined
				? await this.db.select().from(s.jabatan).where(eq(s.jabatan.autoCreated, filter.autoCreated))
				: await this.db.select().from(s.jabatan);
		return rows.map((r) => ({ id: r.id, kode: r.kode, nama: r.nama, kelompokJabatanId: r.kelompokJabatanId, autoCreated: r.autoCreated }));
	}

	async get(id: string): Promise<Jabatan> {
		const rows = await this.db.select().from(s.jabatan).where(eq(s.jabatan.id, id));
		const row = rows[0];
		if (!row) throw notFound(`Jabatan ${id} tidak ditemukan`);
		return { id: row.id, kode: row.kode, nama: row.nama, kelompokJabatanId: row.kelompokJabatanId, autoCreated: row.autoCreated };
	}

	async getMany(ids: string[]): Promise<Jabatan[]> {
		if (ids.length === 0) return [];
		const rows = await this.db.select().from(s.jabatan).where(inArray(s.jabatan.id, ids));
		return rows.map((r) => ({ id: r.id, kode: r.kode, nama: r.nama, kelompokJabatanId: r.kelompokJabatanId, autoCreated: r.autoCreated }));
	}

	async maxKode(): Promise<number> {
		const rows = await this.db
			.select({ max: sql<number | null>`MAX(CAST(${s.jabatan.kode} AS INTEGER))` })
			.from(s.jabatan);
		return rows[0]?.max ?? 0;
	}

	async findByNamaNormalized(nama: string): Promise<Jabatan | null> {
		const norm = normalizeNama(nama);
		const rows = await this.db.select().from(s.jabatan);
		return rows.find((j) => normalizeNama(j.nama) === norm) ? this.get(rows.find((j) => normalizeNama(j.nama) === norm)!.id) : null;
	}

	async create(input: { kode: string; nama: string; kelompokJabatanId: string | null; autoCreated?: boolean }): Promise<Jabatan> {
		const jabatan: Jabatan = {
			id: crypto.randomUUID(),
			kode: input.kode,
			nama: input.nama,
			kelompokJabatanId: input.kelompokJabatanId,
			autoCreated: input.autoCreated ?? false
		};
		await this.db.insert(s.jabatan).values({
			id: jabatan.id,
			kode: jabatan.kode,
			nama: jabatan.nama,
			kelompokJabatanId: jabatan.kelompokJabatanId,
			autoCreated: jabatan.autoCreated
		});
		return jabatan;
	}

	async update(id: string, input: { nama?: string; kelompokJabatanId?: string | null; autoCreated?: boolean }): Promise<Jabatan> {
		const item = await this.get(id);
		const nama = input.nama ?? item.nama;
		const kelompokJabatanId = input.kelompokJabatanId !== undefined ? input.kelompokJabatanId : item.kelompokJabatanId;
		const autoCreated =
			input.autoCreated ?? (input.nama !== undefined || input.kelompokJabatanId !== undefined ? false : item.autoCreated);
		await this.db
			.update(s.jabatan)
			.set({ nama, kelompokJabatanId, autoCreated })
			.where(eq(s.jabatan.id, id));
		return { id, kode: item.kode, nama, kelompokJabatanId, autoCreated };
	}
}

export class DrizzleStandarRepo implements StandarRepo {
	constructor(private readonly db: Db) {}

	async list(jabatanId?: string): Promise<Standar[]> {
		const rows = jabatanId
			? await this.db.select().from(s.standar).where(eq(s.standar.jabatanId, jabatanId))
			: await this.db.select().from(s.standar);
		return standarWithChildren(this.db, rows);
	}

	async get(id: string): Promise<Standar> {
		const rows = await this.db.select().from(s.standar).where(eq(s.standar.id, id));
		if (!rows[0]) throw notFound(`Standar ${id} tidak ditemukan`);
		return (await standarWithChildren(this.db, rows))[0];
	}

	async getMany(ids: string[]): Promise<Standar[]> {
		if (ids.length === 0) return [];
		const rows = await this.db.select().from(s.standar).where(inArray(s.standar.id, ids));
		return standarWithChildren(this.db, rows);
	}

	async getActiveForJabatan(jabatanId: string): Promise<Standar | null> {
		const rows = await this.db.select().from(s.standar).where(and(eq(s.standar.jabatanId, jabatanId), eq(s.standar.aktif, true)));
		if (!rows[0]) return null;
		return (await standarWithChildren(this.db, rows))[0];
	}

	async nextVersi(jabatanId: string): Promise<number> {
		const rows = await this.db.select({ versi: s.standar.versi }).from(s.standar).where(eq(s.standar.jabatanId, jabatanId));
		if (rows.length === 0) return 1;
		return Math.max(...rows.map((r) => r.versi)) + 1;
	}

	async create(standar: Standar): Promise<Standar> {
		return insertStandar(this.db, standar);
	}

	async update(id: string, input: Partial<Standar>): Promise<Standar> {
		const item = await this.get(id);
		const parentSet: Partial<typeof s.standar.$inferInsert> = {};
		if (input.ikhtisar !== undefined) parentSet.ikhtisar = input.ikhtisar;
		if (input.urusanPemerintah !== undefined) parentSet.urusanPemerintah = input.urusanPemerintah;
		if (input.aktif !== undefined) parentSet.aktif = input.aktif;
		if (input.versi !== undefined) parentSet.versi = input.versi;
		if (Object.keys(parentSet).length > 0) {
			await this.db.update(s.standar).set(parentSet).where(eq(s.standar.id, id));
		}
		await replaceStandarChildren(this.db, id, input);
		const merged: Standar = { ...item, ...input, id };
		return merged;
	}

	async activate(id: string): Promise<Standar> {
		const item = await this.get(id);
		await this.db.transaction(async (tx) => {
			await tx
				.update(s.standar)
				.set({ aktif: false })
				.where(and(eq(s.standar.jabatanId, item.jabatanId), eq(s.standar.aktif, true)));
			await tx.update(s.standar).set({ aktif: true }).where(eq(s.standar.id, id));
		});
		return { ...item, aktif: true };
	}
}

export class DrizzleASNRepo implements ASNRepo {
	constructor(private readonly db: Db) {}

	async list(filter?: { q?: string; jabatanId?: string }): Promise<ASN[]> {
		const rows = filter?.jabatanId
			? await this.db.select().from(s.asn).where(eq(s.asn.jabatanId, filter.jabatanId))
			: await this.db.select().from(s.asn);
		if (filter?.q) {
			const q = normalizeNama(filter.q);
			return rows.filter((a) => normalizeNama(a.nama).includes(q) || a.nip.includes(q)).map(toAsn);
		}
		return rows.map(toAsn);
	}

	async get(id: string): Promise<ASN> {
		const rows = await this.db.select().from(s.asn).where(eq(s.asn.id, id));
		const row = rows[0];
		if (!row) throw notFound(`ASN ${id} tidak ditemukan`);
		return toAsn(row);
	}

	async getMany(ids: string[]): Promise<ASN[]> {
		if (ids.length === 0) return [];
		const rows = await this.db.select().from(s.asn).where(inArray(s.asn.id, ids));
		return rows.map(toAsn);
	}

	async getByNip(nip: string): Promise<ASN | null> {
		const rows = await this.db.select().from(s.asn).where(eq(s.asn.nip, nip));
		return rows[0] ? toAsn(rows[0]) : null;
	}

	async upsert(input: ASN): Promise<ASN> {
		await this.db
			.insert(s.asn)
			.values(toAsnRow(input))
			.onConflictDoUpdate({ target: s.asn.nip, set: toAsnRow(input) });
		return input;
	}

	async update(id: string, input: Partial<ASN>): Promise<ASN> {
		const item = await this.get(id);
		const merged = { ...item, ...input, id, updatedAt: new Date().toISOString() };
		const row = toAsnRow(merged);
		const { id: _id, ...set } = row;
		await this.db.update(s.asn).set(set).where(eq(s.asn.id, id));
		return merged;
	}

	async addJabatanHistory(history: ASN_JabatanHistory): Promise<void> {
		await this.db.insert(s.asnJabatanHistory).values({
			id: history.id,
			asnId: history.asnId,
			jabatanId: history.jabatanId,
			tglBerlaku: history.tglBerlaku,
			importBatchId: history.importBatchId
		});
	}

	async listJabatanHistory(asnId: string): Promise<ASN_JabatanHistory[]> {
		const rows = await this.db.select().from(s.asnJabatanHistory).where(eq(s.asnJabatanHistory.asnId, asnId));
		return rows.map((r) => ({
			id: r.id,
			asnId: r.asnId,
			jabatanId: r.jabatanId,
			tglBerlaku: r.tglBerlaku,
			importBatchId: r.importBatchId
		}));
	}
}

export class DrizzleImportBatchRepo implements ImportBatchRepo {
	constructor(private readonly db: Db) {}

	async create(batch: ImportBatch): Promise<ImportBatch> {
		await this.db.insert(s.importBatch).values({
			id: batch.id,
			fileNama: batch.fileNama,
			fileTanggal: batch.fileTanggal,
			jumlahBaris: batch.jumlahBaris,
			jumlahAsnBaru: batch.jumlahAsnBaru,
			jumlahAsnDiupdate: batch.jumlahAsnDiupdate,
			jumlahGagal: batch.jumlahGagal,
			status: batch.status
		});
		return batch;
	}

	async get(id: string): Promise<ImportBatch> {
		const rows = await this.db.select().from(s.importBatch).where(eq(s.importBatch.id, id));
		const row = rows[0];
		if (!row) throw notFound(`Import batch ${id} tidak ditemukan`);
		return {
			id: row.id,
			fileNama: row.fileNama,
			fileTanggal: row.fileTanggal,
			jumlahBaris: row.jumlahBaris,
			jumlahAsnBaru: row.jumlahAsnBaru,
			jumlahAsnDiupdate: row.jumlahAsnDiupdate,
			jumlahGagal: row.jumlahGagal,
			status: row.status
		};
	}
}

export class DrizzleSesiRepo implements SesiRepo {
	constructor(private readonly db: Db) {}

	async list(): Promise<Sesi[]> {
		const rows = await this.db.select().from(s.sesi);
		return rows.map(toSesi);
	}

	async get(id: string): Promise<Sesi> {
		const rows = await this.db.select().from(s.sesi).where(eq(s.sesi.id, id));
		const row = rows[0];
		if (!row) throw notFound(`Sesi ${id} tidak ditemukan`);
		return toSesi(row);
	}

	async getMany(ids: string[]): Promise<Sesi[]> {
		if (ids.length === 0) return [];
		const rows = await this.db.select().from(s.sesi).where(inArray(s.sesi.id, ids));
		return rows.map(toSesi);
	}

	async create(input: { nama: string; periode: string | null; bobotDimensi?: Sesi['bobotDimensi'] }): Promise<Sesi> {
		const sesi: Sesi = {
			id: crypto.randomUUID(),
			nama: input.nama,
			periode: input.periode,
			status: 'draft',
			createdAt: new Date().toISOString(),
			finalizedAt: null,
			bobotDimensi: input.bobotDimensi ?? DEFAULT_BOBOT_DIMENSI
		};
		await this.db.insert(s.sesi).values({
			id: sesi.id,
			nama: sesi.nama,
			periode: sesi.periode,
			status: sesi.status,
			createdAt: sesi.createdAt,
			finalizedAt: sesi.finalizedAt,
			bobotDimensi: sesi.bobotDimensi
		});
		return sesi;
	}

	async update(id: string, input: Partial<Sesi>): Promise<Sesi> {
		const item = await this.get(id);
		const updated = { ...item, ...input, id };
		const { id: _id, ...set } = toSesiRow(updated);
		await this.db.update(s.sesi).set(set).where(eq(s.sesi.id, id));
		return updated;
	}
}

export class DrizzlePenugasanRepo implements PenugasanRepo {
	constructor(private readonly db: Db) {}

	async list(sesiId: string): Promise<Penugasan[]> {
		const rows = await this.db.select().from(s.penugasan).where(eq(s.penugasan.sesiId, sesiId));
		return rows.map(toPenugasan);
	}

	async listByPenilai(penilaiId: string): Promise<Penugasan[]> {
		const rows = await this.db.select().from(s.penugasan).where(eq(s.penugasan.penilaiId, penilaiId));
		return rows.map(toPenugasan);
	}

	async listByAsn(asnId: string): Promise<Penugasan[]> {
		const rows = await this.db.select().from(s.penugasan).where(eq(s.penugasan.asnId, asnId));
		return rows.map(toPenugasan);
	}

	async get(id: string): Promise<Penugasan> {
		const rows = await this.db.select().from(s.penugasan).where(eq(s.penugasan.id, id));
		const row = rows[0];
		if (!row) throw notFound(`Penugasan ${id} tidak ditemukan`);
		return toPenugasan(row);
	}

	async getMany(ids: string[]): Promise<Penugasan[]> {
		if (ids.length === 0) return [];
		const rows = await this.db.select().from(s.penugasan).where(inArray(s.penugasan.id, ids));
		return rows.map(toPenugasan);
	}

	async create(input: Penugasan): Promise<Penugasan> {
		await this.db.insert(s.penugasan).values(toPenugasanRow(input));
		return input;
	}

	async update(id: string, input: Partial<Penugasan>): Promise<Penugasan> {
		const item = await this.get(id);
		const updated = { ...item, ...input, id };
		const { id: _id, ...set } = toPenugasanRow(updated);
		await this.db.update(s.penugasan).set(set).where(eq(s.penugasan.id, id));
		return updated;
	}

	async delete(id: string): Promise<void> {
		await this.get(id);
		await this.db.delete(s.penugasan).where(eq(s.penugasan.id, id));
	}
}

export class DrizzlePenilaianRepo implements PenilaianRepo {
	constructor(private readonly db: Db) {}

	async listKompetensi(penugasanId: string): Promise<PenilaianKompetensi[]> {
		const rows = await this.db.select().from(s.penilaianKompetensi).where(eq(s.penilaianKompetensi.penugasanId, penugasanId));
		return rows.map((r) => ({
			id: r.id,
			penugasanId: r.penugasanId,
			kompetensiId: r.kompetensiId,
			kategori: r.kategori,
			skor: r.skor,
			label: r.label,
			nilaiKonversi: r.nilaiKonversi,
			alasan: r.alasan,
			deskripsi: r.deskripsi
		}));
	}

	async listKompetensiFor(ids: string[]): Promise<Map<string, PenilaianKompetensi[]>> {
		if (ids.length === 0) return new Map();
		const rows = await this.db.select().from(s.penilaianKompetensi).where(inArray(s.penilaianKompetensi.penugasanId, ids));
		return groupBy(rows, (r) => r.penugasanId);
	}

	async upsertKompetensi(item: Omit<PenilaianKompetensi, 'id'>): Promise<PenilaianKompetensi> {
		const value = {
			penugasanId: item.penugasanId,
			kompetensiId: item.kompetensiId,
			kategori: item.kategori,
			skor: item.skor,
			label: item.label,
			nilaiKonversi: item.nilaiKonversi,
			alasan: item.alasan,
			deskripsi: item.deskripsi
		};
		await this.db
			.insert(s.penilaianKompetensi)
			.values({ id: crypto.randomUUID(), ...value })
			.onConflictDoUpdate({
				target: [s.penilaianKompetensi.penugasanId, s.penilaianKompetensi.kompetensiId, s.penilaianKompetensi.kategori],
				set: value
			});
		const rows = await this.db
			.select()
			.from(s.penilaianKompetensi)
			.where(
				and(
					eq(s.penilaianKompetensi.penugasanId, item.penugasanId),
					eq(s.penilaianKompetensi.kompetensiId, item.kompetensiId),
					eq(s.penilaianKompetensi.kategori, item.kategori)
				)
			);
		const row = rows[0];
		return {
			id: row.id,
			penugasanId: row.penugasanId,
			kompetensiId: row.kompetensiId,
			kategori: row.kategori,
			skor: row.skor,
			label: row.label,
			nilaiKonversi: row.nilaiKonversi,
			alasan: row.alasan,
			deskripsi: row.deskripsi
		};
	}

	async listDiklat(penugasanId: string): Promise<PenilaianDiklat[]> {
		const rows = await this.db.select().from(s.penilaianDiklat).where(eq(s.penilaianDiklat.penugasanId, penugasanId));
		return rows.map((r) => ({
			id: r.id,
			penugasanId: r.penugasanId,
			jenis: r.jenis,
			skalaNilai: r.skalaNilai,
			nilaiKonversi: r.nilaiKonversi,
			catatan: r.catatan,
			deskripsi: r.deskripsi
		}));
	}

	async listDiklatFor(ids: string[]): Promise<Map<string, PenilaianDiklat[]>> {
		if (ids.length === 0) return new Map();
		const rows = await this.db.select().from(s.penilaianDiklat).where(inArray(s.penilaianDiklat.penugasanId, ids));
		return groupBy(rows, (r) => r.penugasanId);
	}

	async upsertDiklat(item: Omit<PenilaianDiklat, 'id'>): Promise<PenilaianDiklat> {
		const value = {
			penugasanId: item.penugasanId,
			jenis: item.jenis,
			skalaNilai: item.skalaNilai,
			nilaiKonversi: item.nilaiKonversi,
			catatan: item.catatan,
			deskripsi: item.deskripsi
		};
		await this.db
			.insert(s.penilaianDiklat)
			.values({ id: crypto.randomUUID(), ...value })
			.onConflictDoUpdate({
				target: [s.penilaianDiklat.penugasanId, s.penilaianDiklat.jenis],
				set: value
			});
		const rows = await this.db
			.select()
			.from(s.penilaianDiklat)
			.where(and(eq(s.penilaianDiklat.penugasanId, item.penugasanId), eq(s.penilaianDiklat.jenis, item.jenis)));
		const row = rows[0];
		return {
			id: row.id,
			penugasanId: row.penugasanId,
			jenis: row.jenis,
			skalaNilai: row.skalaNilai,
			nilaiKonversi: row.nilaiKonversi,
			catatan: row.catatan,
			deskripsi: row.deskripsi
		};
	}

	async listSyarat(penugasanId: string): Promise<PenilaianSyarat[]> {
		const rows = await this.db.select().from(s.penilaianSyarat).where(eq(s.penilaianSyarat.penugasanId, penugasanId));
		return rows.map((r) => ({
			id: r.id,
			penugasanId: r.penugasanId,
			item: r.item,
			skalaNilai: r.skalaNilai,
			nilaiKonversi: r.nilaiKonversi,
			catatan: r.catatan,
			deskripsi: r.deskripsi
		}));
	}

	async listSyaratFor(ids: string[]): Promise<Map<string, PenilaianSyarat[]>> {
		if (ids.length === 0) return new Map();
		const rows = await this.db.select().from(s.penilaianSyarat).where(inArray(s.penilaianSyarat.penugasanId, ids));
		return groupBy(rows, (r) => r.penugasanId);
	}

	async upsertSyarat(item: Omit<PenilaianSyarat, 'id'>): Promise<PenilaianSyarat> {
		const value = {
			penugasanId: item.penugasanId,
			item: item.item,
			skalaNilai: item.skalaNilai,
			nilaiKonversi: item.nilaiKonversi,
			catatan: item.catatan,
			deskripsi: item.deskripsi
		};
		await this.db
			.insert(s.penilaianSyarat)
			.values({ id: crypto.randomUUID(), ...value })
			.onConflictDoUpdate({
				target: [s.penilaianSyarat.penugasanId, s.penilaianSyarat.item],
				set: value
			});
		const rows = await this.db
			.select()
			.from(s.penilaianSyarat)
			.where(and(eq(s.penilaianSyarat.penugasanId, item.penugasanId), eq(s.penilaianSyarat.item, item.item)));
		const row = rows[0];
		return {
			id: row.id,
			penugasanId: row.penugasanId,
			item: row.item,
			skalaNilai: row.skalaNilai,
			nilaiKonversi: row.nilaiKonversi,
			catatan: row.catatan,
			deskripsi: row.deskripsi
		};
	}

	async getPotensi(penugasanId: string): Promise<PenilaianPotensi | null> {
		const rows = await this.db.select().from(s.penilaianPotensi).where(eq(s.penilaianPotensi.penugasanId, penugasanId));
		const row = rows[0];
		if (!row) return null;
		return { id: row.id, penugasanId: row.penugasanId, items: row.items, skor: row.skor };
	}

	async listPotensiFor(ids: string[]): Promise<Map<string, PenilaianPotensi>> {
		if (ids.length === 0) return new Map();
		const rows = await this.db.select().from(s.penilaianPotensi).where(inArray(s.penilaianPotensi.penugasanId, ids));
		return new Map(rows.map((r) => [r.penugasanId, { id: r.id, penugasanId: r.penugasanId, items: r.items, skor: r.skor }]));
	}

	async upsertPotensi(penugasanId: string, items: Record<PotensiItemKey, number>): Promise<PenilaianPotensi> {
		const { skor } = scorePotensi(items);
		const value = { penugasanId, items, skor };
		await this.db
			.insert(s.penilaianPotensi)
			.values({ id: crypto.randomUUID(), ...value })
			.onConflictDoUpdate({ target: s.penilaianPotensi.penugasanId, set: value });
		const rows = await this.db.select().from(s.penilaianPotensi).where(eq(s.penilaianPotensi.penugasanId, penugasanId));
		const row = rows[0];
		return { id: row.id, penugasanId: row.penugasanId, items: row.items, skor: row.skor };
	}
}

export class DrizzlePenggunaRepo implements PenggunaRepo {
	constructor(private readonly db: Db) {}

	async list(): Promise<Pengguna[]> {
		const rows = await this.db.select().from(s.pengguna);
		return rows.map((r) => ({ id: r.id, nama: r.nama, role: r.role }));
	}

	async get(id: string): Promise<Pengguna> {
		const rows = await this.db.select().from(s.pengguna).where(eq(s.pengguna.id, id));
		const row = rows[0];
		if (!row) throw notFound(`Pengguna ${id} tidak ditemukan`);
		return { id: row.id, nama: row.nama, role: row.role };
	}

	async getMany(ids: string[]): Promise<Pengguna[]> {
		if (ids.length === 0) return [];
		const rows = await this.db.select().from(s.pengguna).where(inArray(s.pengguna.id, ids));
		return rows.map((r) => ({ id: r.id, nama: r.nama, role: r.role }));
	}

	async listByRole(role: RolePengguna): Promise<Pengguna[]> {
		const rows = await this.db.select().from(s.pengguna).where(eq(s.pengguna.role, role));
		return rows.map((r) => ({ id: r.id, nama: r.nama, role: r.role }));
	}
}

function toAsn(row: typeof s.asn.$inferSelect): ASN {
	return {
		id: row.id,
		nip: row.nip,
		nama: row.nama,
		pangkat: row.pangkat,
		golonganRuang: row.golonganRuang,
		jabatanId: row.jabatanId,
		jenisJabatan: row.jenisJabatan,
		pendidikanTerakhir: row.pendidikanTerakhir,
		bidangKeilmuan: row.bidangKeilmuan,
		unitOrganisasi: row.unitOrganisasi,
		diklatTeknis: row.diklatTeknis,
		diklatManajerial: row.diklatManajerial,
		diklatFungsional: row.diklatFungsional,
		pengalamanJabatan: row.pengalamanJabatan,
		kategoriNilaiSKP: row.kategoriNilaiSKP,
		predikatKinerja: row.predikatKinerja,
		createdAt: row.createdAt,
		updatedAt: row.updatedAt
	};
}

function toAsnRow(a: ASN) {
	return {
		id: a.id,
		nip: a.nip,
		nama: a.nama,
		pangkat: a.pangkat,
		golonganRuang: a.golonganRuang,
		jabatanId: a.jabatanId,
		jenisJabatan: a.jenisJabatan,
		pendidikanTerakhir: a.pendidikanTerakhir,
		bidangKeilmuan: a.bidangKeilmuan,
		unitOrganisasi: a.unitOrganisasi,
		diklatTeknis: a.diklatTeknis,
		diklatManajerial: a.diklatManajerial,
		diklatFungsional: a.diklatFungsional,
		pengalamanJabatan: a.pengalamanJabatan,
		kategoriNilaiSKP: a.kategoriNilaiSKP,
		predikatKinerja: a.predikatKinerja,
		createdAt: a.createdAt,
		updatedAt: a.updatedAt
	};
}

function toSesi(row: typeof s.sesi.$inferSelect): Sesi {
	return {
		id: row.id,
		nama: row.nama,
		periode: row.periode,
		status: row.status,
		createdAt: row.createdAt,
		finalizedAt: row.finalizedAt,
		bobotDimensi: row.bobotDimensi ?? DEFAULT_BOBOT_DIMENSI
	};
}

function toSesiRow(sesi: Sesi) {
	return {
		id: sesi.id,
		nama: sesi.nama,
		periode: sesi.periode,
		status: sesi.status,
		createdAt: sesi.createdAt,
		finalizedAt: sesi.finalizedAt,
		bobotDimensi: sesi.bobotDimensi
	};
}

function toPenugasan(row: typeof s.penugasan.$inferSelect): Penugasan {
	return {
		id: row.id,
		sesiId: row.sesiId,
		asnId: row.asnId,
		penilaiId: row.penilaiId,
		standarSnapshotId: row.standarSnapshotId,
		asnSnapshot: row.asnSnapshot,
		status: row.status,
		inputLocked: row.inputLocked
	};
}

function toPenugasanRow(p: Penugasan) {
	return {
		id: p.id,
		sesiId: p.sesiId,
		asnId: p.asnId,
		penilaiId: p.penilaiId,
		standarSnapshotId: p.standarSnapshotId,
		asnSnapshot: p.asnSnapshot,
		status: p.status,
		inputLocked: p.inputLocked
	};
}

export function createDrizzleRepositories(db: Db): Repositories {
	const repos: Repositories = {
		transaction<T>(fn: (txRepos: Repositories) => Promise<T>): Promise<T> {
			return db.transaction(async (tx) => fn(createDrizzleRepositories(tx)));
		},
		kompetensi: new DrizzleKompetensiRepo(db),
		kelompokJabatan: new DrizzleKelompokJabatanRepo(db),
		jabatan: new DrizzleJabatanRepo(db),
		standar: new DrizzleStandarRepo(db),
		asn: new DrizzleASNRepo(db),
		importBatch: new DrizzleImportBatchRepo(db),
		sesi: new DrizzleSesiRepo(db),
		penugasan: new DrizzlePenugasanRepo(db),
		penilaian: new DrizzlePenilaianRepo(db),
		pengguna: new DrizzlePenggunaRepo(db)
	};
	return repos;
}
