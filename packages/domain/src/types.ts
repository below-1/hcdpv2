import type {
	JenisDiklat,
	ItemSyarat,
	JalurKlasikal,
	JalurNonKlasikal,
	JalurPendidikan,
	KategoriDefault,
	KategoriKompetensi,
	KategoriNilaiSKP,
	KategoriPotensi,
	LabelBidang,
	Label360,
	LabelManajerial,
	LevelBidang,
	ModeKonten,
	PotensiItemKey,
	RolePengguna,
	SkalaDiklat,
	SkalaSyarat,
	StatusImportBatch,
	StatusPenugasan,
	StatusSesi,
	TingkatKepentingan
} from './enums';

export interface JalurPengembangan {
	pendidikan: JalurPendidikan | null;
	klasikal: JalurKlasikal[];
	nonKlasikal: JalurNonKlasikal[];
}

export interface HasilDimensi {
	totalSkor: number | null;
	keterangan: string | null;
	rekomendasi: string | null;
	jalurPengembangan: JalurPengembangan;
}

export type LabelKompetensi = LabelBidang | LabelManajerial | Label360 | 'something wrong';

export interface KelompokJabatan {
	id: string;
	nama: string;
	defaultKompetensi: KelompokKompetensi[];
}

export interface KelompokKompetensi {
	id: string;
	kelompokJabatanId: string;
	kompetensiId: string;
	kategori: KategoriDefault;
	nilaiStandard: number;
}

export interface Jabatan {
	id: string;
	kode: string;
	nama: string;
	kelompokJabatanId: string | null;
	autoCreated: boolean;
}

export interface Standar {
	id: string;
	jabatanId: string;
	versi: number;
	aktif: boolean;
	ikhtisar: string | null;
	urusanPemerintah: string | null;
	createdAt: string;
	bidangs: StandarKompetensi[];
	diklats: StandarDiklat[];
	syarats: StandarSyarat[];
	overrides: StandarKompetensiOverride[];
}

export interface StandarDiklat {
	id: string;
	standarId: string;
	jenis: JenisDiklat;
	modeKonten: ModeKonten;
	daftar: string[];
	deskripsi: string | null;
	kepentingan: TingkatKepentingan;
}

export interface StandarSyarat {
	id: string;
	standarId: string;
	item: ItemSyarat;
	nilai: string;
	kepentingan: TingkatKepentingan;
}

export interface Kompetensi {
	id: string;
	kategori: KategoriKompetensi;
	kode: number;
	nama: string;
}

export interface StandarKompetensi {
	id: string;
	standarId: string;
	kompetensiId: string;
	levelWajib: LevelBidang;
}

export interface StandarKompetensiOverride {
	id: string;
	standarId: string;
	kompetensiId: string;
	kategori: KategoriDefault;
	nilaiStandard: number;
}

export interface ASN {
	id: string;
	nip: string;
	nama: string;
	pangkat: string | null;
	golonganRuang: string | null;
	jabatanId: string | null;
	jenisJabatan: string | null;
	pendidikanTerakhir: string | null;
	bidangKeilmuan: string | null;
	unitOrganisasi: string | null;
	diklatTeknis: string[];
	diklatManajerial: string[];
	diklatFungsional: string[];
	pengalamanJabatan: string | null;
	kategoriNilaiSKP: KategoriNilaiSKP | null;
	predikatKinerja: string | null;
	createdAt: string;
	updatedAt: string;
}

export interface ASN_JabatanHistory {
	id: string;
	asnId: string;
	jabatanId: string;
	tglBerlaku: string;
	importBatchId: string | null;
}

export interface ImportBatch {
	id: string;
	fileNama: string;
	fileTanggal: string;
	jumlahBaris: number;
	jumlahAsnBaru: number;
	jumlahAsnDiupdate: number;
	jumlahGagal: number;
	status: StatusImportBatch;
}

export interface BobotDimensi {
	bidang: number;
	manajerial: number;
	'360': number;
	diklat: number;
	syarat: number;
	potensi: number;
}

export const DEFAULT_BOBOT_DIMENSI: BobotDimensi = {
	bidang: 20,
	manajerial: 20,
	'360': 20,
	diklat: 15,
	syarat: 15,
	potensi: 10
};

export interface HasilDimensiAgregasi {
	achievableMax: number;
	totalNilai: number;
	normalized: number;
	weight: number;
	weightedScore: number;
	isComplete: boolean;
}

export interface HasilAgregasi {
	final: number | null;
	kategoriPotensi: KategoriPotensi | null;
	box: number | null;
	bobot: BobotDimensi;
	dimensi: {
		bidang: HasilDimensiAgregasi;
		manajerial: HasilDimensiAgregasi;
		'360': HasilDimensiAgregasi;
		diklat: HasilDimensiAgregasi;
		syarat: HasilDimensiAgregasi;
		potensi: HasilDimensiAgregasi;
	};
}

export interface Sesi {
	id: string;
	nama: string;
	periode: string | null;
	status: StatusSesi;
	createdAt: string;
	finalizedAt: string | null;
	bobotDimensi?: BobotDimensi;
}

export interface AsnSnapshot {
	pangkat: string | null;
	golonganRuang: string | null;
	pendidikanTerakhir: string | null;
	bidangKeilmuan: string | null;
	pengalamanJabatan: string | null;
	kategoriNilaiSKP: KategoriNilaiSKP | null;
	predikatKinerja: string | null;
	diklatTeknis: string[];
	diklatManajerial: string[];
	diklatFungsional: string[];
}

export interface Penugasan {
	id: string;
	sesiId: string;
	asnId: string;
	penilaiId: string;
	standarSnapshotId: string;
	asnSnapshot: AsnSnapshot;
	status: StatusPenugasan;
	inputLocked: boolean;
}

export interface PenilaianKompetensi {
	id: string;
	penugasanId: string;
	kompetensiId: string;
	kategori: KategoriKompetensi;
	skor: number | LevelBidang | null;
	label: LabelKompetensi | null;
	nilaiKonversi: number | null;
	alasan: string | null;
	deskripsi?: string | null;
}

export interface PenilaianDiklat {
	id: string;
	penugasanId: string;
	jenis: JenisDiklat;
	skalaNilai: SkalaDiklat | null;
	nilaiKonversi: number | null;
	catatan: string | null;
	deskripsi?: string | null;
}

export interface PenilaianSyarat {
	id: string;
	penugasanId: string;
	item: ItemSyarat;
	skalaNilai: SkalaSyarat | null;
	nilaiKonversi: number | null;
	catatan: string | null;
	deskripsi?: string | null;
}

export interface Pengguna {
	id: string;
	nama: string;
	role: RolePengguna;
}

export interface PenilaianPotensi {
	id?: string;
	penugasanId: string;
	items: Record<PotensiItemKey, number>;
	skor: number;
}
