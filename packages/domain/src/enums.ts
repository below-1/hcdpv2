export const KATEGORI_KOMPETENSI = ['bidang', 'manajerial', '360'] as const;
export type KategoriKompetensi = (typeof KATEGORI_KOMPETENSI)[number];

export const KATEGORI_DEFAULT = ['manajerial', '360'] as const;
export type KategoriDefault = (typeof KATEGORI_DEFAULT)[number];

export const DIMENSI = ['bidang', 'manajerial', '360', 'diklat', 'syarat'] as const;
export type Dimensi = (typeof DIMENSI)[number];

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

export const KATEGORI_NILAI_SKP_ORDER = ['Kurang', 'Cukup', 'Baik', 'Sangat Baik'] as const;
export type KategoriNilaiSKP = (typeof KATEGORI_NILAI_SKP_ORDER)[number];

export function normalizeKategoriNilaiSKP(value: string): KategoriNilaiSKP | null {
	const norm = value.trim().toLowerCase().replace(/\s+/g, ' ');
	if (norm === 'kurang') return 'Kurang';
	if (norm === 'cukup') return 'Cukup';
	if (norm === 'baik') return 'Baik';
	if (norm === 'sangat baik') return 'Sangat Baik';
	return null;
}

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
