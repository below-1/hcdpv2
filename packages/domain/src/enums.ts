export const KATEGORI_KOMPETENSI = ['bidang', 'manajerial', '360'] as const;
export type KategoriKompetensi = (typeof KATEGORI_KOMPETENSI)[number];

export const KATEGORI_DEFAULT = ['manajerial', '360'] as const;
export type KategoriDefault = (typeof KATEGORI_DEFAULT)[number];

export const DIMENSI = ['bidang', 'manajerial', '360', 'diklat', 'syarat', 'potensi'] as const;
export type Dimensi = (typeof DIMENSI)[number];

export const POTENSI_ITEM_KEYS = [
	'KB',
	'KK',
	'MM',
	'PK',
	'POL',
	'TEG',
	'PD',
	'KD',
	'TAAT',
	'SE',
	'DTS',
	'MB',
	'ID'
] as const;
export type PotensiItemKey = (typeof POTENSI_ITEM_KEYS)[number];

export const JENIS_DIKLAT = ['teknis', 'manajerial', 'fungsional'] as const;
export type JenisDiklat = (typeof JENIS_DIKLAT)[number];

export const ITEM_SYARAT = ['pengalaman', 'pangkat', 'jenjangPendidikan', 'bidangIlmu', 'predikatSKP'] as const;
export type ItemSyarat = (typeof ITEM_SYARAT)[number];

export const LEVEL_BIDANG_ORDER = ['KURANG', 'CUKUP', 'BAIK', 'BAIK SEKALI'] as const;
export type LevelBidang = (typeof LEVEL_BIDANG_ORDER)[number];

export const LABEL_BIDANG = [
	'Diatas Standar',
	'Sesuai Standar',
	'Dibawah Standar -1',
	'Dibawah Standar -2',
	'Dibawah Standar -3'
] as const;
export type LabelBidang = (typeof LABEL_BIDANG)[number];

export const LABEL_MANAJERIAL = ['Diatas Standar', 'Sesuai Standar', 'Dibawah Standar'] as const;
export type LabelManajerial = (typeof LABEL_MANAJERIAL)[number];

export const LABEL_360 = ['Diatas Standar', 'Sesuai Standar', 'Dibawah Standar'] as const;
export type Label360 = (typeof LABEL_360)[number];

export const SKALA_DIKLAT = ['Sesuai', 'Relevan', 'Tidak Sesuai', 'something wrong', 'empty'] as const;
export type SkalaDiklat = (typeof SKALA_DIKLAT)[number];

export const SKALA_SYARAT_MANUAL = ['Sesuai', 'Relevan', 'Tidak Sesuai'] as const;
export type SkalaSyaratManual = (typeof SKALA_SYARAT_MANUAL)[number];

export const SKALA_SYARAT_RANK = ['Lebih Tinggi', 'Sesuai', 'Lebih Rendah'] as const;
export type SkalaSyaratRank = (typeof SKALA_SYARAT_RANK)[number];

export const SKALA_SYARAT_PREDIKAT = ['Diatas Standar', 'Sesuai Standar', 'Dibawah Standar'] as const;
export type SkalaSyaratPredikat = (typeof SKALA_SYARAT_PREDIKAT)[number];
export type SkalaSyarat = SkalaSyaratManual | SkalaSyaratRank | SkalaSyaratPredikat | 'something wrong';

export const PANGKAT_GOLONGAN_ORDER = [
	{ nama: 'Juru Muda', golongan: 'Ia' },
	{ nama: 'Juru Muda Tingkat I', golongan: 'Ib' },
	{ nama: 'Juru', golongan: 'Ic' },
	{ nama: 'Juru Tingkat I', golongan: 'Id' },
	{ nama: 'Pengatur Muda', golongan: 'IIa' },
	{ nama: 'Pengatur Muda Tingkat I', golongan: 'IIb' },
	{ nama: 'Pengatur Tingkat I', golongan: 'IIc' },
	{ nama: 'Penata Muda', golongan: 'IId' },
	{ nama: 'Penata Muda Tingkat I', golongan: 'IIIa' },
	{ nama: 'Penata', golongan: 'IIIb' },
	{ nama: 'Penata Tingkat I', golongan: 'IIIc' },
	{ nama: 'Pembina', golongan: 'IIId' },
	{ nama: 'Pembina Tingkat I', golongan: 'IVa' },
	{ nama: 'Pembina Utama Muda', golongan: 'IVb' },
	{ nama: 'Pembina Utama Madya', golongan: 'IVc' },
	{ nama: 'Pembina Utama', golongan: 'IVd' }
] as const;
export type PangkatGolongan = (typeof PANGKAT_GOLONGAN_ORDER)[number];

function normalizePangkatNama(value: string): string {
	let s = value.toUpperCase().replace(/\./g, ' ').replace(/\//g, ' ').replace(/\s+/g, ' ').trim();
	s = s.replace(/\bTK\b/g, 'TINGKAT');
	if (!s.endsWith('TINGKAT I')) {
		s = s.replace(/\bI$/g, 'TINGKAT I');
	}
	return s;
}

function normalizePangkatGolongan(value: string): string {
	return value.toUpperCase().replace(/[^IVXABCD]/g, '');
}

export function pangkatIndex(value: string | null): number | null {
	if (!value) return null;
	const golongan = normalizePangkatGolongan(value);
	if (golongan.length > 0) {
		const byGolongan = PANGKAT_GOLONGAN_ORDER.findIndex((p) => normalizePangkatGolongan(p.golongan) === golongan);
		if (byGolongan !== -1) return byGolongan;
	}
	const nama = normalizePangkatNama(value);
	if (nama.length > 0) {
		const byNama = PANGKAT_GOLONGAN_ORDER.findIndex((p) => normalizePangkatNama(p.nama) === nama);
		if (byNama !== -1) return byNama;
	}
	return null;
}

export function asnPangkatIndex(asn: { pangkat: string | null; golonganRuang: string | null }): number | null {
	return pangkatIndex(asn.golonganRuang) ?? pangkatIndex(asn.pangkat);
}

export const JENJANG_PENDIDIKAN_ORDER = [
	{ kode: 'SD', label: 'SD / SD Sederajat', nilai: 0 },
	{ kode: 'SLTP', label: 'SMP / SLTP Sederajat', nilai: 1 },
	{ kode: 'SLTA', label: 'SMA / SMK / SLTA Sederajat', nilai: 2 },
	{ kode: 'D1', label: 'D1 / Diploma I', nilai: 3 },
	{ kode: 'D2', label: 'D2 / Diploma II', nilai: 4 },
	{ kode: 'D3', label: 'D3 / Diploma III', nilai: 5 },
	{ kode: 'S1/D4', label: 'S1 / D4 — Sarjana & Sarjana Terapan', nilai: 6 },
	{ kode: 'S2', label: 'S2 / Magister', nilai: 7 },
	{ kode: 'S3', label: 'S3 / Doktor', nilai: 8 }
] as const;
export type JenjangPendidikan = (typeof JENJANG_PENDIDIKAN_ORDER)[number];

const JENJANG_TOKEN_NILAI: ReadonlyArray<{ token: string; nilai: number }> = [
	{ token: 'DASAR', nilai: 0 },
	{ token: 'SD', nilai: 0 },
	{ token: 'SDLB', nilai: 0 },
	{ token: 'SLTP', nilai: 1 },
	{ token: 'SMP', nilai: 1 },
	{ token: 'MTS', nilai: 1 },
	{ token: 'SLTA', nilai: 2 },
	{ token: 'SMA', nilai: 2 },
	{ token: 'SMK', nilai: 2 },
	{ token: 'MA', nilai: 2 },
	{ token: 'MADRASAH', nilai: 2 },
	{ token: 'D1', nilai: 3 },
	{ token: 'D2', nilai: 4 },
	{ token: 'D3', nilai: 5 },
	{ token: 'S1', nilai: 6 },
	{ token: 'D4', nilai: 6 },
	{ token: 'SARJANA', nilai: 6 },
	{ token: 'S2', nilai: 7 },
	{ token: 'MAGISTER', nilai: 7 },
	{ token: 'S3', nilai: 8 },
	{ token: 'DOKTOR', nilai: 8 },
	{ token: 'DOKTORAL', nilai: 8 }
];

export function jenjangIndex(value: string | null): number | null {
	if (!value) return null;
	const tokens = value.toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
	let min: number | null = null;
	for (const t of tokens) {
		for (const { token, nilai } of JENJANG_TOKEN_NILAI) {
			if (t === token) {
				min = min === null ? nilai : Math.min(min, nilai);
				break;
			}
		}
	}
	return min;
}

export const KATEGORI_NILAI_SKP_ORDER = ['Butuh Perbaikan', 'Baik', 'Sangat Baik'] as const;
export type KategoriNilaiSKP = (typeof KATEGORI_NILAI_SKP_ORDER)[number];

export function normalizeKategoriNilaiSKP(value: string): KategoriNilaiSKP | null {
	const norm = value.trim().toLowerCase().replace(/\s+/g, ' ');
	if (norm === 'butuh perbaikan' || norm === 'perlu perbaikan' || norm === 'kurang' || norm === 'cukup') return 'Butuh Perbaikan';
	if (norm === 'baik') return 'Baik';
	if (norm === 'sangat baik') return 'Sangat Baik';
	return null;
}

export const PREDIKAT_KINERJA_ORDER = ['Perlu Perbaikan', 'Sesuai Ekspektasi', 'Diatas Ekspektasi'] as const;
export type PredikatKinerja = (typeof PREDIKAT_KINERJA_ORDER)[number];

export function normalizePredikatKinerja(value: string | null | undefined): PredikatKinerja | null {
	if (!value) return null;
	const norm = value.trim().toLowerCase().replace(/\s+/g, ' ');
	if (norm === 'perlu perbaikan' || norm === 'butuh perbaikan' || norm.includes('bawah')) return 'Perlu Perbaikan';
	if (norm.includes('atas')) return 'Diatas Ekspektasi';
	if (norm.includes('sesuai')) return 'Sesuai Ekspektasi';
	return null;
}

export const KATEGORI_POTENSI = ['Potensial Rendah', 'Potensial Menengah', 'Potensial Tinggi'] as const;
export type KategoriPotensi = (typeof KATEGORI_POTENSI)[number];

export const BOX_LABEL: Record<number, string> = {
	1: 'Bermasalah',
	2: 'Kurang Sesuai',
	3: 'Berkinerja Rendah',
	4: 'Potensi Terabaikan',
	5: 'Kinerja Solid',
	6: 'Berpotensi Tinggi',
	7: 'Kinerja Baik',
	8: 'Bintang',
	9: 'Bintang Kinerja'
};

export const MODE_KONTEN = ['daftar', 'deskripsi'] as const;
export type ModeKonten = (typeof MODE_KONTEN)[number];

export const TINGKAT_KEPENTINGAN = ['Penting', 'Mutlak'] as const;
export type TingkatKepentingan = (typeof TINGKAT_KEPENTINGAN)[number];

export const ROLE_PENGGUNA = ['admin', 'penilai', 'asn'] as const;
export type RolePengguna = (typeof ROLE_PENGGUNA)[number];

export const STATUS_SESI = ['draft', 'aktif', 'menunggu_finalisasi', 'selesai'] as const;
export type StatusSesi = (typeof STATUS_SESI)[number];

export const STATUS_PENUGASAN = ['belum', 'disubmit'] as const;
export type StatusPenugasan = (typeof STATUS_PENUGASAN)[number];

export const STATUS_IMPORT_BATCH = ['berhasil', 'sebagian', 'gagal'] as const;
export type StatusImportBatch = (typeof STATUS_IMPORT_BATCH)[number];

export const JALUR_PENDIDIKAN = ['Tugas Belajar'] as const;
export type JalurPendidikan = (typeof JALUR_PENDIDIKAN)[number];

export const JALUR_KLASIKAL = [
	'Pelatihan struktural kepemimpinan',
	'Pelatihan manajerial',
	'Pelatihan teknis',
	'Pelatihan fungsional',
	'Pelatihan sosial kultural',
	'Seminar/konferensi/sarasehan',
	'Workshop atau lokakarya',
	'Kursus',
	'Penataran',
	'Bimbingan teknis',
	'Sosialisasi',
	'Jalur pengembangan kompetensi dalam bentuk klasikal lainnya'
] as const;
export type JalurKlasikal = (typeof JALUR_KLASIKAL)[number];

export const JALUR_NON_KLASIKAL = [
	'Coaching',
	'Mentoring',
	'E-learning',
	'Pelatihan Jarak Jauh',
	'Datasering (secondment)',
	'Pembelajaran alam terbuka (outbond)',
	'Patok banding (benchmarking)',
	'Pertukaran antar PNS dengan pegawai swasta/BUMN/BUMD',
	'Belajar mandiri (self development)',
	'Komunitas belajar (community of practices)',
	'Bimbingan di tempat kerja',
	'Magang/praktik kerja',
	'Jalur pengembangan kompetensi dalam bentuk pelatihan non klasikal lainnya'
] as const;
export type JalurNonKlasikal = (typeof JALUR_NON_KLASIKAL)[number];
