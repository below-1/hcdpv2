export const KATEGORI_KOMPETENSI = ['bidang', 'manajerial', '360'] as const;
export type KategoriKompetensi = (typeof KATEGORI_KOMPETENSI)[number];

export const DIMENSI = ['bidang', 'manajerial', '360', 'diklat', 'syarat'] as const;
export type Dimensi = (typeof DIMENSI)[number];

export const JENIS_DIKLAT = ['teknis', 'manajerial', 'fungsional'] as const;
export type JenisDiklat = (typeof JENIS_DIKLAT)[number];

export const ITEM_SYARAT = ['pengalaman', 'pangkat', 'jenjangPendidikan', 'bidangIlmu', 'predikatSKP'] as const;
export type ItemSyarat = (typeof ITEM_SYARAT)[number];

export const LEVEL_BIDANG_ORDER = ['KURANG', 'CUKUP', 'BAIK', 'BAIK SEKALI'] as const;
export type LevelBidang = (typeof LEVEL_BIDANG_ORDER)[number];

export type LabelBidang =
	| 'Diatas Standar'
	| 'Sesuai Standar'
	| 'Dibawah Standar -1'
	| 'Dibawah Standar -2'
	| 'Dibawah Standar -3';

export type LabelManajerial = 'Diatas Standar' | 'Sesuai Standar' | 'Dibawah Standar';

export const SKALA_DIKLAT = ['Sesuai', 'Relevan', 'Tidak Sesuai', 'something wrong', 'empty'] as const;
export type SkalaDiklat = (typeof SKALA_DIKLAT)[number];

export type SkalaSyaratManual = 'Sesuai' | 'Relevan' | 'Tidak Sesuai';
export type SkalaSyaratRank = 'Lebih Tinggi' | 'Sesuai' | 'Lebih Rendah';
export type SkalaSyaratPredikat = 'Diatas Standar' | 'Sesuai Standar' | 'Dibawah Standar';
export type SkalaSyarat = SkalaSyaratManual | SkalaSyaratRank | SkalaSyaratPredikat | 'something wrong';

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

export type TingkatKepentingan = 'Penting' | 'Mutlak';

export type ModeKonten = 'daftar' | 'deskripsi';

export const ROLE_PENGGUNA = ['admin', 'penilai', 'asn'] as const;
export type RolePengguna = (typeof ROLE_PENGGUNA)[number];

export const STATUS_SESI = ['draft', 'aktif', 'menunggu_finalisasi', 'selesai'] as const;
export type StatusSesi = (typeof STATUS_SESI)[number];

export const STATUS_PENUGASAN = ['belum', 'disubmit'] as const;
export type StatusPenugasan = (typeof STATUS_PENUGASAN)[number];

export const STATUS_IMPORT_BATCH = ['berhasil', 'sebagian', 'gagal'] as const;
export type StatusImportBatch = (typeof STATUS_IMPORT_BATCH)[number];
