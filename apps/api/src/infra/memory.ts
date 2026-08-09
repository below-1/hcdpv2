import type {
	ASN,
	ASN_JabatanHistory,
	BobotDimensi,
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
	Standar
} from '@hcdp/domain';
import type { KategoriKompetensi, PotensiItemKey, RolePengguna } from '@hcdp/domain';
import { DEFAULT_BOBOT_DIMENSI, scorePotensi } from '@hcdp/domain';
import { notFound } from '../boundary/errors';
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
} from '../boundary/ports';

export class MemoryDb {
	kompetensi = new Map<string, Kompetensi>();
	kelompokJabatan = new Map<string, KelompokJabatan>();
	jabatan = new Map<string, Jabatan>();
	standar = new Map<string, Standar>();
	asn = new Map<string, ASN>();
	asnHistory = new Map<string, ASN_JabatanHistory[]>();
	importBatch = new Map<string, ImportBatch>();
	sesi = new Map<string, Sesi>();
	penugasan = new Map<string, Penugasan>();
	penilaianKompetensi = new Map<string, PenilaianKompetensi>();
	penilaianDiklat = new Map<string, PenilaianDiklat>();
	penilaianSyarat = new Map<string, PenilaianSyarat>();
	penilaianPotensi = new Map<string, PenilaianPotensi>();
	pengguna = new Map<string, Pengguna>();
}

function uid(): string {
	return crypto.randomUUID();
}

function normalizeNama(nama: string): string {
	return nama.trim().toLowerCase().replace(/\s+/g, ' ');
}

export class MemoryKompetensiRepo implements KompetensiRepo {
	constructor(private readonly db: MemoryDb) {}

	async list(): Promise<Kompetensi[]> {
		return [...this.db.kompetensi.values()];
	}

	async listByKategori(kategori: KategoriKompetensi): Promise<Kompetensi[]> {
		return [...this.db.kompetensi.values()].filter((k) => k.kategori === kategori);
	}

	async get(id: string): Promise<Kompetensi> {
		const item = this.db.kompetensi.get(id);
		if (!item) throw notFound(`Kompetensi ${id} tidak ditemukan`);
		return item;
	}
}

export class MemoryKelompokJabatanRepo implements KelompokJabatanRepo {
	constructor(private readonly db: MemoryDb) {}

	async list(): Promise<KelompokJabatan[]> {
		return [...this.db.kelompokJabatan.values()];
	}

	async get(id: string): Promise<KelompokJabatan> {
		const item = this.db.kelompokJabatan.get(id);
		if (!item) throw notFound(`Kelompok jabatan ${id} tidak ditemukan`);
		return item;
	}

	async create(input: { nama: string }): Promise<KelompokJabatan> {
		const item: KelompokJabatan = { id: uid(), nama: input.nama, defaultKompetensi: [] };
		this.db.kelompokJabatan.set(item.id, item);
		return item;
	}

	async update(id: string, input: { nama: string }): Promise<KelompokJabatan> {
		const item = await this.get(id);
		const updated = { ...item, nama: input.nama };
		this.db.kelompokJabatan.set(id, updated);
		return updated;
	}

	async delete(id: string): Promise<void> {
		if (!this.db.kelompokJabatan.delete(id)) throw notFound(`Kelompok jabatan ${id} tidak ditemukan`);
	}

	async setDefaultKompetensi(id: string, kompetensi: KelompokKompetensi[]): Promise<KelompokJabatan> {
		const item = await this.get(id);
		const updated = { ...item, defaultKompetensi: kompetensi };
		this.db.kelompokJabatan.set(id, updated);
		return updated;
	}
}

export class MemoryJabatanRepo implements JabatanRepo {
	constructor(private readonly db: MemoryDb) {}

	async list(filter?: { autoCreated?: boolean }): Promise<Jabatan[]> {
		let items = [...this.db.jabatan.values()];
		if (filter?.autoCreated !== undefined) {
			items = items.filter((j) => j.autoCreated === filter.autoCreated);
		}
		return items;
	}

	async get(id: string): Promise<Jabatan> {
		const item = this.db.jabatan.get(id);
		if (!item) throw notFound(`Jabatan ${id} tidak ditemukan`);
		return item;
	}

	async findByNamaNormalized(nama: string): Promise<Jabatan | null> {
		const norm = normalizeNama(nama);
		return [...this.db.jabatan.values()].find((j) => normalizeNama(j.nama) === norm) ?? null;
	}

	async create(input: { kode: string; nama: string; kelompokJabatanId: string | null; autoCreated?: boolean }): Promise<Jabatan> {
		const item: Jabatan = {
			id: uid(),
			kode: input.kode,
			nama: input.nama,
			kelompokJabatanId: input.kelompokJabatanId,
			autoCreated: input.autoCreated ?? false
		};
		this.db.jabatan.set(item.id, item);
		return item;
	}

	async update(id: string, input: { nama?: string; kelompokJabatanId?: string | null; autoCreated?: boolean }): Promise<Jabatan> {
		const item = await this.get(id);
		const updated: Jabatan = {
			...item,
			nama: input.nama ?? item.nama,
			kelompokJabatanId: input.kelompokJabatanId !== undefined ? input.kelompokJabatanId : item.kelompokJabatanId,
			autoCreated: input.autoCreated ?? (input.nama !== undefined || input.kelompokJabatanId !== undefined ? false : item.autoCreated)
		};
		this.db.jabatan.set(id, updated);
		return updated;
	}
}

export class MemoryStandarRepo implements StandarRepo {
	constructor(private readonly db: MemoryDb) {}

	async list(jabatanId?: string): Promise<Standar[]> {
		let items = [...this.db.standar.values()];
		if (jabatanId) items = items.filter((s) => s.jabatanId === jabatanId);
		return items;
	}

	async get(id: string): Promise<Standar> {
		const item = this.db.standar.get(id);
		if (!item) throw notFound(`Standar ${id} tidak ditemukan`);
		return item;
	}

	async getActiveForJabatan(jabatanId: string): Promise<Standar | null> {
		return [...this.db.standar.values()].find((s) => s.jabatanId === jabatanId && s.aktif) ?? null;
	}

	async nextVersi(jabatanId: string): Promise<number> {
		const versis = [...this.db.standar.values()]
			.filter((s) => s.jabatanId === jabatanId)
			.map((s) => s.versi);
		return versis.length === 0 ? 1 : Math.max(...versis) + 1;
	}

	async create(standar: Standar): Promise<Standar> {
		this.db.standar.set(standar.id, standar);
		return standar;
	}

	async update(id: string, input: Partial<Standar>): Promise<Standar> {
		const item = await this.get(id);
		const updated = { ...item, ...input, id };
		this.db.standar.set(id, updated);
		return updated;
	}

	async activate(id: string): Promise<Standar> {
		const item = await this.get(id);
		for (const [key, s] of this.db.standar) {
			if (s.jabatanId === item.jabatanId && s.id !== id) {
				this.db.standar.set(key, { ...s, aktif: false });
			}
		}
		const activated = { ...item, aktif: true };
		this.db.standar.set(id, activated);
		return activated;
	}
}

export class MemoryASNRepo implements ASNRepo {
	constructor(private readonly db: MemoryDb) {}

	async list(filter?: { q?: string; jabatanId?: string }): Promise<ASN[]> {
		let items = [...this.db.asn.values()];
		if (filter?.jabatanId) items = items.filter((a) => a.jabatanId === filter.jabatanId);
		if (filter?.q) {
			const q = normalizeNama(filter.q);
			items = items.filter((a) => normalizeNama(a.nama).includes(q) || a.nip.includes(q));
		}
		return items;
	}

	async get(id: string): Promise<ASN> {
		const item = this.db.asn.get(id);
		if (!item) throw notFound(`ASN ${id} tidak ditemukan`);
		return item;
	}

	async getByNip(nip: string): Promise<ASN | null> {
		return [...this.db.asn.values()].find((a) => a.nip === nip) ?? null;
	}

	async upsert(input: ASN): Promise<ASN> {
		this.db.asn.set(input.id, input);
		return input;
	}

	async update(id: string, input: Partial<ASN>): Promise<ASN> {
		const item = await this.get(id);
		const updated = { ...item, ...input, id, updatedAt: new Date().toISOString() };
		this.db.asn.set(id, updated);
		return updated;
	}

	async addJabatanHistory(history: ASN_JabatanHistory): Promise<void> {
		const existing = this.db.asnHistory.get(history.asnId) ?? [];
		existing.push(history);
		this.db.asnHistory.set(history.asnId, existing);
	}

	async listJabatanHistory(asnId: string): Promise<ASN_JabatanHistory[]> {
		return this.db.asnHistory.get(asnId) ?? [];
	}
}

export class MemoryImportBatchRepo implements ImportBatchRepo {
	constructor(private readonly db: MemoryDb) {}

	async create(batch: ImportBatch): Promise<ImportBatch> {
		this.db.importBatch.set(batch.id, batch);
		return batch;
	}

	async get(id: string): Promise<ImportBatch> {
		const item = this.db.importBatch.get(id);
		if (!item) throw notFound(`Import batch ${id} tidak ditemukan`);
		return item;
	}
}

export class MemorySesiRepo implements SesiRepo {
	constructor(private readonly db: MemoryDb) {}

	async list(): Promise<Sesi[]> {
		return [...this.db.sesi.values()];
	}

	async get(id: string): Promise<Sesi> {
		const item = this.db.sesi.get(id);
		if (!item) throw notFound(`Sesi ${id} tidak ditemukan`);
		if (!item.bobotDimensi) {
			item.bobotDimensi = DEFAULT_BOBOT_DIMENSI;
		}
		return item;
	}

	async create(input: { nama: string; periode: string | null; bobotDimensi?: BobotDimensi }): Promise<Sesi> {
		const item: Sesi = {
			id: uid(),
			nama: input.nama,
			periode: input.periode,
			status: 'draft',
			createdAt: new Date().toISOString(),
			finalizedAt: null,
			bobotDimensi: input.bobotDimensi ?? DEFAULT_BOBOT_DIMENSI
		};
		this.db.sesi.set(item.id, item);
		return item;
	}

	async update(id: string, input: Partial<Sesi>): Promise<Sesi> {
		const item = await this.get(id);
		const updated = { ...item, ...input, id };
		this.db.sesi.set(id, updated);
		return updated;
	}
}

export class MemoryPenugasanRepo implements PenugasanRepo {
	constructor(private readonly db: MemoryDb) {}

	async list(sesiId: string): Promise<Penugasan[]> {
		return [...this.db.penugasan.values()].filter((p) => p.sesiId === sesiId);
	}

	async listByPenilai(penilaiId: string): Promise<Penugasan[]> {
		return [...this.db.penugasan.values()].filter((p) => p.penilaiId === penilaiId);
	}

	async listByAsn(asnId: string): Promise<Penugasan[]> {
		return [...this.db.penugasan.values()].filter((p) => p.asnId === asnId);
	}

	async get(id: string): Promise<Penugasan> {
		const item = this.db.penugasan.get(id);
		if (!item) throw notFound(`Penugasan ${id} tidak ditemukan`);
		return item;
	}

	async create(input: Penugasan): Promise<Penugasan> {
		this.db.penugasan.set(input.id, input);
		return input;
	}

	async update(id: string, input: Partial<Penugasan>): Promise<Penugasan> {
		const item = await this.get(id);
		const updated = { ...item, ...input, id };
		this.db.penugasan.set(id, updated);
		return updated;
	}

	async delete(id: string): Promise<void> {
		if (!this.db.penugasan.delete(id)) throw notFound(`Penugasan ${id} tidak ditemukan`);
	}
}

export class MemoryPenilaianRepo implements PenilaianRepo {
	constructor(private readonly db: MemoryDb) {}

	async listKompetensi(penugasanId: string): Promise<PenilaianKompetensi[]> {
		return [...this.db.penilaianKompetensi.values()].filter((p) => p.penugasanId === penugasanId);
	}

	async upsertKompetensi(item: Omit<PenilaianKompetensi, 'id'>): Promise<PenilaianKompetensi> {
		const existing = [...this.db.penilaianKompetensi.values()].find(
			(p) => p.penugasanId === item.penugasanId && p.kompetensiId === item.kompetensiId && p.kategori === item.kategori
		);
		const key = existing?.id ?? uid();
		const stored = { ...item, id: key };
		this.db.penilaianKompetensi.set(key, stored);
		return stored;
	}

	async listDiklat(penugasanId: string): Promise<PenilaianDiklat[]> {
		return [...this.db.penilaianDiklat.values()].filter((p) => p.penugasanId === penugasanId);
	}

	async upsertDiklat(item: Omit<PenilaianDiklat, 'id'>): Promise<PenilaianDiklat> {
		const existing = [...this.db.penilaianDiklat.values()].find((p) => p.penugasanId === item.penugasanId && p.jenis === item.jenis);
		const key = existing?.id ?? uid();
		const stored = { ...item, id: key };
		this.db.penilaianDiklat.set(key, stored);
		return stored;
	}

	async listSyarat(penugasanId: string): Promise<PenilaianSyarat[]> {
		return [...this.db.penilaianSyarat.values()].filter((p) => p.penugasanId === penugasanId);
	}

	async upsertSyarat(item: Omit<PenilaianSyarat, 'id'>): Promise<PenilaianSyarat> {
		const existing = [...this.db.penilaianSyarat.values()].find((p) => p.penugasanId === item.penugasanId && p.item === item.item);
		const key = existing?.id ?? uid();
		const stored = { ...item, id: key };
		this.db.penilaianSyarat.set(key, stored);
		return stored;
	}

	async getPotensi(penugasanId: string): Promise<PenilaianPotensi | null> {
		return this.db.penilaianPotensi.get(penugasanId) ?? null;
	}

	async upsertPotensi(penugasanId: string, items: Record<PotensiItemKey, number>): Promise<PenilaianPotensi> {
		const { skor } = scorePotensi(items);
		const existing = this.db.penilaianPotensi.get(penugasanId);
		const key = existing?.id ?? uid();
		const stored: PenilaianPotensi = { id: key, penugasanId, items, skor };
		this.db.penilaianPotensi.set(penugasanId, stored);
		return stored;
	}
}

export class MemoryPenggunaRepo implements PenggunaRepo {
	constructor(private readonly db: MemoryDb) {}

	async list(): Promise<Pengguna[]> {
		return [...this.db.pengguna.values()];
	}

	async get(id: string): Promise<Pengguna> {
		const item = this.db.pengguna.get(id);
		if (!item) throw notFound(`Pengguna ${id} tidak ditemukan`);
		return item;
	}

	async listByRole(role: RolePengguna): Promise<Pengguna[]> {
		return [...this.db.pengguna.values()].filter((u) => u.role === role);
	}
}

export function createMemoryRepositories(db: MemoryDb): Repositories {
	return {
		kompetensi: new MemoryKompetensiRepo(db),
		kelompokJabatan: new MemoryKelompokJabatanRepo(db),
		jabatan: new MemoryJabatanRepo(db),
		standar: new MemoryStandarRepo(db),
		asn: new MemoryASNRepo(db),
		importBatch: new MemoryImportBatchRepo(db),
		sesi: new MemorySesiRepo(db),
		penugasan: new MemoryPenugasanRepo(db),
		penilaian: new MemoryPenilaianRepo(db),
		pengguna: new MemoryPenggunaRepo(db)
	};
}
