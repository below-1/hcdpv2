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
	Standar
} from '@hcdp/domain';
import type { KategoriKompetensi, PotensiItemKey, RolePengguna } from '@hcdp/domain';

export interface KompetensiRepo {
	list(): Promise<Kompetensi[]>;
	listByKategori(kategori: KategoriKompetensi): Promise<Kompetensi[]>;
	get(id: string): Promise<Kompetensi>;
}

export interface KelompokJabatanRepo {
	list(): Promise<KelompokJabatan[]>;
	get(id: string): Promise<KelompokJabatan>;
	create(input: { nama: string }): Promise<KelompokJabatan>;
	update(id: string, input: { nama: string }): Promise<KelompokJabatan>;
	delete(id: string): Promise<void>;
	setDefaultKompetensi(id: string, kompetensi: KelompokKompetensi[]): Promise<KelompokJabatan>;
}

export interface JabatanRepo {
	list(filter?: { autoCreated?: boolean }): Promise<Jabatan[]>;
	get(id: string): Promise<Jabatan>;
	getMany(ids: string[]): Promise<Jabatan[]>;
	maxKode(): Promise<number>;
	findByNamaNormalized(nama: string): Promise<Jabatan | null>;
	create(input: { kode: string; nama: string; kelompokJabatanId: string | null; autoCreated?: boolean }): Promise<Jabatan>;
	update(id: string, input: { nama?: string; kelompokJabatanId?: string | null; autoCreated?: boolean }): Promise<Jabatan>;
}

export interface StandarRepo {
	list(jabatanId?: string): Promise<Standar[]>;
	get(id: string): Promise<Standar>;
	getMany(ids: string[]): Promise<Standar[]>;
	getActiveForJabatan(jabatanId: string): Promise<Standar | null>;
	nextVersi(jabatanId: string): Promise<number>;
	create(standar: Standar): Promise<Standar>;
	update(id: string, input: Partial<Standar>): Promise<Standar>;
	activate(id: string): Promise<Standar>;
}

export interface ASNRepo {
	list(filter?: { q?: string; jabatanId?: string }): Promise<ASN[]>;
	get(id: string): Promise<ASN>;
	getMany(ids: string[]): Promise<ASN[]>;
	getByNip(nip: string): Promise<ASN | null>;
	upsert(input: ASN): Promise<ASN>;
	update(id: string, input: Partial<ASN>): Promise<ASN>;
	addJabatanHistory(history: ASN_JabatanHistory): Promise<void>;
	listJabatanHistory(asnId: string): Promise<ASN_JabatanHistory[]>;
}

export interface ImportBatchRepo {
	create(batch: ImportBatch): Promise<ImportBatch>;
	get(id: string): Promise<ImportBatch>;
}

export interface SesiRepo {
	list(): Promise<Sesi[]>;
	get(id: string): Promise<Sesi>;
	getMany(ids: string[]): Promise<Sesi[]>;
	create(input: { nama: string; periode: string | null }): Promise<Sesi>;
	update(id: string, input: Partial<Sesi>): Promise<Sesi>;
}

export interface PenugasanRepo {
	list(sesiId: string): Promise<Penugasan[]>;
	listByPenilai(penilaiId: string): Promise<Penugasan[]>;
	listByAsn(asnId: string): Promise<Penugasan[]>;
	get(id: string): Promise<Penugasan>;
	getMany(ids: string[]): Promise<Penugasan[]>;
	create(input: Penugasan): Promise<Penugasan>;
	update(id: string, input: Partial<Penugasan>): Promise<Penugasan>;
	delete(id: string): Promise<void>;
}

export interface PenilaianRepo {
	listKompetensi(penugasanId: string): Promise<PenilaianKompetensi[]>;
	listKompetensiFor(ids: string[]): Promise<Map<string, PenilaianKompetensi[]>>;
	upsertKompetensi(item: Omit<PenilaianKompetensi, 'id'>): Promise<PenilaianKompetensi>;
	listDiklat(penugasanId: string): Promise<PenilaianDiklat[]>;
	listDiklatFor(ids: string[]): Promise<Map<string, PenilaianDiklat[]>>;
	upsertDiklat(item: Omit<PenilaianDiklat, 'id'>): Promise<PenilaianDiklat>;
	listSyarat(penugasanId: string): Promise<PenilaianSyarat[]>;
	listSyaratFor(ids: string[]): Promise<Map<string, PenilaianSyarat[]>>;
	upsertSyarat(item: Omit<PenilaianSyarat, 'id'>): Promise<PenilaianSyarat>;
	getPotensi(penugasanId: string): Promise<PenilaianPotensi | null>;
	listPotensiFor(ids: string[]): Promise<Map<string, PenilaianPotensi>>;
	upsertPotensi(penugasanId: string, items: Record<PotensiItemKey, number>): Promise<PenilaianPotensi>;
}

export interface PenggunaRepo {
	list(): Promise<Pengguna[]>;
	get(id: string): Promise<Pengguna>;
	getMany(ids: string[]): Promise<Pengguna[]>;
	listByRole(role: RolePengguna): Promise<Pengguna[]>;
}

export interface Repositories {
	transaction<T>(fn: (repos: Repositories) => Promise<T>): Promise<T>;
	kompetensi: KompetensiRepo;
	kelompokJabatan: KelompokJabatanRepo;
	jabatan: JabatanRepo;
	standar: StandarRepo;
	asn: ASNRepo;
	importBatch: ImportBatchRepo;
	sesi: SesiRepo;
	penugasan: PenugasanRepo;
	penilaian: PenilaianRepo;
	pengguna: PenggunaRepo;
}
