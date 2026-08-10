import type {
	ASN,
	AsnSnapshot,
	Jabatan,
	KelompokJabatan,
	KelompokKompetensi,
	Kompetensi,
	Pengguna,
	Penugasan,
	Sesi,
	Standar
} from '@hcdp/domain';
import {
	DEFAULT_BOBOT_DIMENSI,
	LEVEL_BIDANG_ORDER,
	POTENSI_ITEM_KEYS,
	bidangDeskripsi,
	bidangNilai,
	compareAsnPangkat,
	compareBidang,
	compareJenjang,
	compareManajerial,
	comparePredikatSKP,
	diklatDeskripsi,
	diklatNilai,
	manajerialNilai,
	scorePotensi,
	syaratDeskripsi,
	syaratNilai
} from '@hcdp/domain';
import type { KategoriKompetensi, LevelBidang, PotensiItemKey, SkalaDiklat, SkalaSyarat } from '@hcdp/domain';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import type { AnySQLiteTable } from 'drizzle-orm/sqlite-core';
import { seedJabatanList } from '../seed/jabatan-data';
import { createStandarSeedList } from '../seed/standar-data';
import { isDiklatEmpty } from '../services/standar-utils';
import * as s from './schema';

export interface SeedResult {
	db: LibSQLDatabase<typeof s>;
	kompetensi: Kompetensi[];
	kelompok: KelompokJabatan[];
	jabatan: Jabatan[];
	standar: Standar[];
	asn: ASN[];
	sesi: Sesi[];
	penugasan: Penugasan[];
	pengguna: Pengguna[];
	jabatanTanpaStandar: Jabatan;
}

const BIDANG: string[] = [
	'Penguasaan regulasi',
	'Teknologi informasi',
	'Konsep surat/naskah dinas',
	'Keterampilan menulis',
	'Ketelitian/detail',
	'Kerapihan bekerja',
	'Kemandirian',
	'Multitasking'
];

const MANAJERIAL: string[] = [
	'Berpikir Analitis',
	'Adaptasi terhadap Perubahan',
	'Integritas',
	'Keuletan',
	'Inisiatif',
	'Kerja Sama',
	'Berorientasi Pada Pelayanan',
	'Interaksi Sosial'
];

const BIDANG_LEVEL_DELTA: number[][] = [
	[-1, -1, 0, 0],
	[0, 0, 0, 1],
	[0, 1, 1, 1]
];

const SKOR_DELTA: number[][] = [
	[-1, -1, -0.5, 0],
	[0, 0, 0, 0.5],
	[0.5, 0.5, 1, 1]
];

const DIKLAT_SCALES: SkalaDiklat[][] = [
	['Tidak Sesuai', 'Relevan', 'Relevan'],
	['Relevan', 'Sesuai', 'Sesuai'],
	['Sesuai', 'Sesuai', 'Sesuai']
];

const SYARAT_MANUAL_SCALES: SkalaSyarat[][] = [
	['Tidak Sesuai', 'Relevan'],
	['Relevan', 'Sesuai'],
	['Sesuai', 'Sesuai']
];

function roundHalf(v: number): number {
	return Math.round(v * 2) / 2;
}

const NAMA_DEPAN = ['Agus', 'Budi', 'Citra', 'Dewi', 'Eko', 'Fitri', 'Gita', 'Hendra', 'Indah', 'Joko', 'Kartika', 'Lukman', 'Maya', 'Nurul', 'Oka', 'Putri', 'Rizky', 'Sari', 'Teguh', 'Wulan'];
const NAMA_BELAKANG = ['Santoso', 'Rahayu', 'Wibowo', 'Lestari', 'Marlina', 'Prasetyo', 'Handayani', 'Wijaya', 'Permata', 'Saputra', 'Putri', 'Hakim', 'Sari', 'Hidayah', 'Haryanto', 'Kurnia', 'Utami', 'Setiawan', 'Nugroho', 'Anggraini'];
const GOLONGAN_SEED: Array<{ nama: string; golongan: string }> = [
	{ nama: 'Juru Muda', golongan: 'Ia' },
	{ nama: 'Juru', golongan: 'Ic' },
	{ nama: 'Pengatur Muda', golongan: 'IIa' },
	{ nama: 'Pengatur', golongan: 'IIc' },
	{ nama: 'Pengatur Tingkat I', golongan: 'IId' },
	{ nama: 'Penata Muda', golongan: 'IIIa' },
	{ nama: 'Penata', golongan: 'IIIb' },
	{ nama: 'Penata Tingkat I', golongan: 'IIIc' },
	{ nama: 'Pembina', golongan: 'IVa' },
	{ nama: 'Pembina Tingkat I', golongan: 'IVb' }
];
const PENDIDIKAN_SEED = ['S1/D4', 'S2', 'D3', 'SLTA', 'S3', 'D1', 'SLTP'];
const BIDANG_ILMU_SEED = ['Manajemen', 'Akuntansi', 'Hukum', 'Ekonomi', 'Teknik Informatika', 'Administrasi Publik', 'Kesehatan Masyarakat', 'Pendidikan', 'Ilmu Pemerintahan', 'Psikologi', 'Statistik', 'Komunikasi'];
const UNIT_SEED = ['SDM', 'Keuangan', 'Hukum', 'Perencanaan'];
const SKP_SEED = ['Sangat Baik', 'Baik', 'Butuh Perbaikan'] as const;

function kompetensi(kategori: KategoriKompetensi, kode: number, nama: string): Kompetensi {
	return { id: `k-${kategori}-${kode}`, kategori, kode, nama };
}

function defaultSet(kelompokId: string, manajerial: Kompetensi[], tigaEnamNol: Kompetensi[], nilai: number): KelompokKompetensi[] {
	return [
		...manajerial.map((m) => ({ id: `kk-${kelompokId}-${m.id}`, kelompokJabatanId: kelompokId, kompetensiId: m.id, kategori: 'manajerial' as const, nilaiStandard: nilai })),
		...tigaEnamNol.map((m) => ({ id: `kk-${kelompokId}-${m.id}`, kelompokJabatanId: kelompokId, kompetensiId: m.id, kategori: '360' as const, nilaiStandard: nilai }))
	];
}

async function chunkInsert<T>(db: LibSQLDatabase<typeof s>, table: AnySQLiteTable, rows: T[], chunkSize = 500): Promise<void> {
	for (let i = 0; i < rows.length; i += chunkSize) {
		await db.insert(table).values(rows.slice(i, i + chunkSize));
	}
}

export async function seedDatabase(db: LibSQLDatabase<typeof s>): Promise<SeedResult> {
	const bidang = BIDANG.map((nama, i) => kompetensi('bidang', i + 1, nama));
	const manajerial = MANAJERIAL.map((nama, i) => kompetensi('manajerial', i + 1, nama));
	const tigaEnamNol = MANAJERIAL.map((nama, i) => kompetensi('360', i + 1, nama));
	const kompetensiList = [...bidang, ...manajerial, ...tigaEnamNol];
	await chunkInsert(db, s.kompetensi, kompetensiList.map((k) => ({ id: k.id, kategori: k.kategori, kode: k.kode, nama: k.nama })));

	const kelompokList: KelompokJabatan[] = [
		{ id: 'kel-1', nama: 'Pelaksana', defaultKompetensi: defaultSet('kel-1', manajerial, tigaEnamNol, 4) },
		{ id: 'kel-2', nama: 'Ahli Pertama', defaultKompetensi: defaultSet('kel-2', manajerial, tigaEnamNol, 4) },
		{ id: 'kel-3', nama: 'Ahli Muda', defaultKompetensi: defaultSet('kel-3', manajerial, tigaEnamNol, 3.5) },
		{ id: 'kel-4', nama: 'Ahli Madya', defaultKompetensi: defaultSet('kel-4', manajerial, tigaEnamNol, 3.5) }
	];
	await chunkInsert(db, s.kelompokJabatan, kelompokList.map((k) => ({ id: k.id, nama: k.nama })));
	await chunkInsert(
		db,
		s.kelompokKompetensi,
		kelompokList.flatMap((k) =>
			k.defaultKompetensi.map((kk) => ({
				id: kk.id,
				kelompokJabatanId: kk.kelompokJabatanId,
				kompetensiId: kk.kompetensiId,
				kategori: kk.kategori,
				nilaiStandard: kk.nilaiStandard
			}))
		)
	);

	const jabatanList: Jabatan[] = seedJabatanList;
	await chunkInsert(
		db,
		s.jabatan,
		jabatanList.map((j) => ({ id: j.id, kode: j.kode, nama: j.nama, kelompokJabatanId: j.kelompokJabatanId, autoCreated: j.autoCreated }))
	);

	const standarList: Standar[] = createStandarSeedList(kelompokList, bidang);
	await chunkInsert(
		db,
		s.standar,
		standarList.map((st) => ({
			id: st.id,
			jabatanId: st.jabatanId,
			versi: st.versi,
			aktif: st.aktif,
			ikhtisar: st.ikhtisar,
			urusanPemerintah: st.urusanPemerintah,
			createdAt: st.createdAt
		}))
	);
	await chunkInsert(
		db,
		s.standarKompetensi,
		standarList.flatMap((st) => st.bidangs.map((b) => ({ id: b.id, standarId: b.standarId, kompetensiId: b.kompetensiId, levelWajib: b.levelWajib })))
	);
	await chunkInsert(
		db,
		s.standarDiklat,
		standarList.flatMap((st) =>
			st.diklats.map((d) => ({ id: d.id, standarId: d.standarId, jenis: d.jenis, modeKonten: d.modeKonten, daftar: d.daftar, deskripsi: d.deskripsi, kepentingan: d.kepentingan }))
		)
	);
	await chunkInsert(
		db,
		s.standarSyarat,
		standarList.flatMap((st) => st.syarats.map((sy) => ({ id: sy.id, standarId: sy.standarId, item: sy.item, nilai: sy.nilai, kepentingan: sy.kepentingan })))
	);
	await chunkInsert(
		db,
		s.standarKompetensiOverride,
		standarList.flatMap((st) =>
			st.overrides.map((o) => ({ id: o.id, standarId: o.standarId, kompetensiId: o.kompetensiId, kategori: o.kategori, nilaiStandard: o.nilaiStandard }))
		)
	);

	function asn(id: string, nip: string, nama: string, jabatanId: string | null, partial: Partial<ASN>): ASN {
		return {
			id,
			nip,
			nama,
			pangkat: null,
			golonganRuang: null,
			jabatanId,
			jenisJabatan: 'Pelaksana',
			pendidikanTerakhir: null,
			bidangKeilmuan: null,
			unitOrganisasi: 'Biro SDM',
			diklatTeknis: [],
			diklatManajerial: [],
			diklatFungsional: [],
			pengalamanJabatan: null,
			kategoriNilaiSKP: null,
			predikatKinerja: null,
			createdAt: '2026-08-01T00:00:00.000Z',
			updatedAt: '2026-08-01T00:00:00.000Z',
			...partial
		};
	}

	function snapshotOf(a: ASN): AsnSnapshot {
		return {
			pangkat: a.pangkat,
			golonganRuang: a.golonganRuang,
			pendidikanTerakhir: a.pendidikanTerakhir,
			bidangKeilmuan: a.bidangKeilmuan,
			pengalamanJabatan: a.pengalamanJabatan,
			kategoriNilaiSKP: a.kategoriNilaiSKP,
			predikatKinerja: a.predikatKinerja,
			diklatTeknis: a.diklatTeknis,
			diklatManajerial: a.diklatManajerial,
			diklatFungsional: a.diklatFungsional
		};
	}

	function generatedAsn(index: number): ASN {
		const g = GOLONGAN_SEED[index % GOLONGAN_SEED.length];
		const skp = SKP_SEED[index % SKP_SEED.length];
		return asn(
			`a-${index}`,
			`1988${String(index).padStart(14, '0')}`,
			`${NAMA_DEPAN[(index * 3) % NAMA_DEPAN.length]} ${NAMA_BELAKANG[(index * 5) % NAMA_BELAKANG.length]}`,
			`j-${1 + (index % 50)}`,
			{
				pangkat: g.nama,
				golonganRuang: g.golongan,
				pendidikanTerakhir: PENDIDIKAN_SEED[index % PENDIDIKAN_SEED.length],
				bidangKeilmuan: BIDANG_ILMU_SEED[(index * 7) % BIDANG_ILMU_SEED.length],
				unitOrganisasi: `Biro ${UNIT_SEED[index % UNIT_SEED.length]}`,
				pengalamanJabatan: `${2 + (index % 14)} tahun di bidang kepegawaian`,
				kategoriNilaiSKP: skp,
				predikatKinerja: skp === 'Sangat Baik' ? 'Diatas Ekspektasi' : skp === 'Baik' ? 'Sesuai Ekspektasi' : 'Perlu Perbaikan',
				diklatTeknis: index % 4 === 0 ? ['Pelatihan Umum'] : [],
				diklatManajerial: [],
				diklatFungsional: []
			}
		);
	}

	const asnList: ASN[] = [
		asn('a-1', '198001012006041001', 'Budi Santoso', 'j-1', {
			pangkat: 'Penata Muda',
			golonganRuang: 'IId',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Manajemen',
			diklatTeknis: ['Pelayanan Prima'],
			diklatManajerial: ['Diklatpim IV'],
			pengalamanJabatan: '5 tahun di bidang kepegawaian',
			kategoriNilaiSKP: 'Sangat Baik',
			predikatKinerja: 'Diatas Ekspektasi'
		}),
		asn('a-2', '198503102010122001', 'Siti Rahayu', 'j-2', {
			pangkat: 'Penata Muda',
			golonganRuang: 'IId',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Akuntansi',
			diklatTeknis: ['Manajemen Kepegawaian'],
			pengalamanJabatan: '3 tahun di bidang kepegawaian',
			kategoriNilaiSKP: 'Baik',
			predikatKinerja: 'Sesuai Ekspektasi'
		}),
		asn('a-3', '197905012007011002', 'Agus Wibowo', 'j-6', {
			pangkat: 'Pengatur Tingkat I',
			golonganRuang: 'IIc',
			pendidikanTerakhir: 'D3',
			bidangKeilmuan: 'Administrasi Perkantoran',
			kategoriNilaiSKP: 'Butuh Perbaikan'
		}),
		asn('a-4', '199003152012042003', 'Dewi Lestari', 'j-99', {
			pangkat: 'Penata Muda Tingkat I',
			golonganRuang: 'IIIa',
			pendidikanTerakhir: 'S2',
			bidangKeilmuan: 'Ilmu Pemerintahan',
			kategoriNilaiSKP: 'Baik'
		}),
		asn('a-5', '198807212010122005', 'Rina Marlina', 'j-10', {
			pangkat: 'Pengatur Muda',
			golonganRuang: 'X',
			pendidikanTerakhir: 'TK',
			bidangKeilmuan: 'Akuntansi',
			kategoriNilaiSKP: null
		}),
		asn('a-6', '199104122014031002', 'Eko Prasetyo', 'j-21', {
			pangkat: 'Penata Muda',
			golonganRuang: 'IId',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Teknik Informatika',
			diklatTeknis: ['Software Development Lifecycle'],
			pengalamanJabatan: '4 tahun di bidang sistem informasi',
			kategoriNilaiSKP: 'Baik',
			predikatKinerja: 'Sesuai Ekspektasi'
		}),
		asn('a-7', '198708232011012004', 'Fitri Handayani', 'j-22', {
			pangkat: 'Penata',
			golonganRuang: 'IIIb',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Kearsipan',
			diklatTeknis: ['Digitalisasi & Preservasi Arsip'],
			pengalamanJabatan: '6 tahun di bidang pengawasan & kearsipan',
			kategoriNilaiSKP: 'Sangat Baik',
			predikatKinerja: 'Diatas Ekspektasi'
		}),
		asn('a-8', '199302142016021001', 'Hendra Wijaya', 'j-23', {
			pangkat: 'Pengatur Tingkat I',
			golonganRuang: 'IIc',
			pendidikanTerakhir: 'S1',
			bidangKeilmuan: 'Ilmu Pemerintahan',
			diklatTeknis: [],
			pengalamanJabatan: '2 tahun di bidang SDM',
			kategoriNilaiSKP: 'Butuh Perbaikan',
			predikatKinerja: 'Perlu Perbaikan'
		}),
		asn('a-9', '199511052018012002', 'Indah Permata', 'j-24', {
			pangkat: 'Pengatur Muda',
			golonganRuang: 'IIa',
			pendidikanTerakhir: 'S1',
			bidangKeilmuan: 'Ekonomi Pembangunan',
			diklatTeknis: ['Penyusunan RPJMD/Renstra'],
			pengalamanJabatan: '3 tahun di perencanaan',
			kategoriNilaiSKP: 'Baik',
			predikatKinerja: 'Sesuai Ekspektasi'
		}),
		asn('a-10', '198206182005011003', 'Joko Widodo', 'j-25', {
			pangkat: 'Pembina',
			golonganRuang: 'IVa',
			pendidikanTerakhir: 'S2',
			bidangKeilmuan: 'Akuntansi',
			diklatTeknis: ['Audit Kinerja Pemerintah'],
			diklatManajerial: ['Diklatpim III'],
			pengalamanJabatan: '12 tahun sebagai auditor',
			kategoriNilaiSKP: 'Sangat Baik',
			predikatKinerja: 'Diatas Ekspektasi'
		}),
		asn('a-11', '198909122012042006', 'Kartika Putri', 'j-26', {
			pangkat: 'Penata Muda Tingkat I',
			golonganRuang: 'IIIa',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Administrasi Publik',
			diklatTeknis: ['Penyusunan Anjab & ABK'],
			pengalamanJabatan: '4 tahun di bidang kepegawaian',
			kategoriNilaiSKP: 'Baik',
			predikatKinerja: 'Sesuai Ekspektasi'
		}),
		asn('a-12', '198403252008021004', 'Lukman Hakim', 'j-27', {
			pangkat: 'Penata Tingkat I',
			golonganRuang: 'IIIc',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Psikologi',
			diklatTeknis: ['Metode Assessment Center BEI'],
			pengalamanJabatan: '8 tahun di assessment center',
			kategoriNilaiSKP: 'Baik',
			predikatKinerja: 'Sesuai Ekspektasi'
		}),
		asn('a-13', '199201302015032001', 'Maya Sari', 'j-28', {
			pangkat: 'Penata Muda',
			golonganRuang: 'IIIa',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Ilmu Komunikasi',
			diklatTeknis: ['Manajemen Komunikasi Krisis'],
			pengalamanJabatan: '5 tahun di kehumasan',
			kategoriNilaiSKP: 'Sangat Baik',
			predikatKinerja: 'Diatas Ekspektasi'
		}),
		asn('a-14', '199407152017041003', 'Ahmad Fauzi', 'j-29', {
			pangkat: 'Pengatur',
			golonganRuang: 'IIc',
			pendidikanTerakhir: 'S1',
			bidangKeilmuan: 'Hukum',
			diklatTeknis: ['Pengawasan Pemerintahan Daerah (P2UPD)'],
			pengalamanJabatan: '4 tahun di pengawasan',
			kategoriNilaiSKP: 'Baik',
			predikatKinerja: 'Sesuai Ekspektasi'
		}),
		asn('a-15', '198610102009032005', 'Nurul Hidayah', 'j-41', {
			pangkat: 'Penata',
			golonganRuang: 'IIIb',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Manajemen',
			diklatTeknis: ['Manajemen Perkantoran Modern'],
			pengalamanJabatan: '7 tahun di kepala subbagian',
			kategoriNilaiSKP: 'Baik',
			predikatKinerja: 'Sesuai Ekspektasi'
		}),
		asn('a-16', '197804122002121001', 'Bambang Haryanto', 'j-43', {
			pangkat: 'Pembina Tingkat I',
			golonganRuang: 'IVb',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Manajemen SDM',
			diklatTeknis: ['Manajemen Pelatihan & Bangkom ASN'],
			diklatManajerial: ['Diklatpim II / Kepemimpinan Nasional'],
			pengalamanJabatan: '15 tahun di manajemen publik',
			kategoriNilaiSKP: 'Sangat Baik',
			predikatKinerja: 'Diatas Ekspektasi'
		}),
		asn('a-17', '199008082014022003', 'Christine Wijaya', 'j-44', {
			pangkat: 'Penata Muda',
			golonganRuang: 'IIIa',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Manajemen',
			diklatTeknis: ['Sistem Penilaian Kinerja Permenpan'],
			pengalamanJabatan: '3 tahun di penilaian kinerja',
			kategoriNilaiSKP: 'Baik',
			predikatKinerja: 'Sesuai Ekspektasi'
		}),
		asn('a-18', '198312012007011005', 'Dedi Supriadi', 'j-45', {
			pangkat: 'Pembina',
			golonganRuang: 'IVa',
			pendidikanTerakhir: 'S2',
			bidangKeilmuan: 'Teknik Informatika',
			diklatTeknis: ['Manajemen SPBE (Sistem Pemerintahan Berbasis Elektronik)'],
			diklatManajerial: ['Diklatpim III'],
			pengalamanJabatan: '10 tahun di pusdatin',
			kategoriNilaiSKP: 'Sangat Baik',
			predikatKinerja: 'Diatas Ekspektasi'
		}),
		asn('a-19', '199605202019012001', 'Endang Kurnia', 'j-46', {
			pangkat: 'Pengatur Muda Tingkat I',
			golonganRuang: 'IIb',
			pendidikanTerakhir: 'S1',
			bidangKeilmuan: 'Hukum',
			diklatTeknis: [],
			pengalamanJabatan: '2 tahun di bagian hukum',
			kategoriNilaiSKP: 'Butuh Perbaikan',
			predikatKinerja: 'Perlu Perbaikan'
		}),
		asn('a-20', '199103142015031004', 'Farhan Saputra', 'j-50', {
			pangkat: 'Penata Muda',
			golonganRuang: 'IIIa',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Administrasi Publik',
			diklatTeknis: ['Standar Pelayanan Publik & Indeks Kepuasan'],
			pengalamanJabatan: '4 tahun di pelayanan publik',
			kategoriNilaiSKP: 'Baik',
			predikatKinerja: 'Sesuai Ekspektasi'
		})
	];

	const penggunaList: Pengguna[] = [
		{ id: 'u-admin', nama: 'Admin Utama', role: 'admin' },
		{ id: 'u-1', nama: 'Siti Penilai', role: 'penilai' },
		{ id: 'u-2', nama: 'Budi Penilai', role: 'penilai' },
		{ id: 'u-3', nama: 'Dewi Pengguna', role: 'asn' }
	];

	const sesiList: Sesi[] = [
		{ id: 'se-1', nama: 'Sesi Penilaian 2026-1', periode: '2026', status: 'aktif', createdAt: '2026-08-02T00:00:00.000Z', finalizedAt: null, bobotDimensi: DEFAULT_BOBOT_DIMENSI },
		{ id: 'se-2', nama: 'Sesi Penilaian 2026-2', periode: '2026', status: 'aktif', createdAt: '2026-08-03T00:00:00.000Z', finalizedAt: null, bobotDimensi: DEFAULT_BOBOT_DIMENSI }
	];

	const penugasanList: Penugasan[] = [
		// Sesi se-1 (2 penugasans, keduanya belum)
		{ id: 'p-1', sesiId: 'se-1', asnId: 'a-1', penilaiId: 'u-1', standarSnapshotId: 's-1', asnSnapshot: snapshotOf(asnList[0]), status: 'belum', inputLocked: false },
		{ id: 'p-2', sesiId: 'se-1', asnId: 'a-2', penilaiId: 'u-1', standarSnapshotId: 's-2', asnSnapshot: snapshotOf(asnList[1]), status: 'belum', inputLocked: false },

		// Sesi se-2 (17 penugasans, semuanya belum)
		{ id: 'p-3', sesiId: 'se-2', asnId: 'a-3', penilaiId: 'u-2', standarSnapshotId: 's-6', asnSnapshot: snapshotOf(asnList[2]), status: 'belum', inputLocked: false },
		{ id: 'p-4', sesiId: 'se-2', asnId: 'a-6', penilaiId: 'u-1', standarSnapshotId: 's-21', asnSnapshot: snapshotOf(asnList[5]), status: 'belum', inputLocked: false },
		{ id: 'p-5', sesiId: 'se-2', asnId: 'a-7', penilaiId: 'u-1', standarSnapshotId: 's-22', asnSnapshot: snapshotOf(asnList[6]), status: 'belum', inputLocked: false },
		{ id: 'p-6', sesiId: 'se-2', asnId: 'a-8', penilaiId: 'u-1', standarSnapshotId: 's-23', asnSnapshot: snapshotOf(asnList[7]), status: 'belum', inputLocked: false },
		{ id: 'p-7', sesiId: 'se-2', asnId: 'a-9', penilaiId: 'u-2', standarSnapshotId: 's-24', asnSnapshot: snapshotOf(asnList[8]), status: 'belum', inputLocked: false },
		{ id: 'p-8', sesiId: 'se-2', asnId: 'a-10', penilaiId: 'u-2', standarSnapshotId: 's-25', asnSnapshot: snapshotOf(asnList[9]), status: 'belum', inputLocked: false },
		{ id: 'p-9', sesiId: 'se-2', asnId: 'a-11', penilaiId: 'u-2', standarSnapshotId: 's-26', asnSnapshot: snapshotOf(asnList[10]), status: 'belum', inputLocked: false },
		{ id: 'p-10', sesiId: 'se-2', asnId: 'a-12', penilaiId: 'u-2', standarSnapshotId: 's-27', asnSnapshot: snapshotOf(asnList[11]), status: 'belum', inputLocked: false },
		{ id: 'p-11', sesiId: 'se-2', asnId: 'a-13', penilaiId: 'u-2', standarSnapshotId: 's-28', asnSnapshot: snapshotOf(asnList[12]), status: 'belum', inputLocked: false },
		{ id: 'p-12', sesiId: 'se-2', asnId: 'a-14', penilaiId: 'u-1', standarSnapshotId: 's-29', asnSnapshot: snapshotOf(asnList[13]), status: 'belum', inputLocked: false },
		{ id: 'p-13', sesiId: 'se-2', asnId: 'a-15', penilaiId: 'u-1', standarSnapshotId: 's-41', asnSnapshot: snapshotOf(asnList[14]), status: 'belum', inputLocked: false },
		{ id: 'p-14', sesiId: 'se-2', asnId: 'a-16', penilaiId: 'u-1', standarSnapshotId: 's-43', asnSnapshot: snapshotOf(asnList[15]), status: 'belum', inputLocked: false },
		{ id: 'p-15', sesiId: 'se-2', asnId: 'a-17', penilaiId: 'u-2', standarSnapshotId: 's-44', asnSnapshot: snapshotOf(asnList[16]), status: 'belum', inputLocked: false },
		{ id: 'p-16', sesiId: 'se-2', asnId: 'a-18', penilaiId: 'u-2', standarSnapshotId: 's-45', asnSnapshot: snapshotOf(asnList[17]), status: 'belum', inputLocked: false },
		{ id: 'p-17', sesiId: 'se-2', asnId: 'a-19', penilaiId: 'u-2', standarSnapshotId: 's-46', asnSnapshot: snapshotOf(asnList[18]), status: 'belum', inputLocked: false },
		{ id: 'p-18', sesiId: 'se-2', asnId: 'a-20', penilaiId: 'u-2', standarSnapshotId: 's-50', asnSnapshot: snapshotOf(asnList[19]), status: 'belum', inputLocked: false },
		{ id: 'p-19', sesiId: 'se-2', asnId: 'a-5', penilaiId: 'u-1', standarSnapshotId: 's-10', asnSnapshot: snapshotOf(asnList[4]), status: 'belum', inputLocked: false }
	];

	// Bulk-generate hundreds of ASN + penugasan per sesi for a fuller demo
	const TARGET_PENUGASAN_PER_SESI = 350;
	const se1Needed = Math.max(0, TARGET_PENUGASAN_PER_SESI - penugasanList.filter((p) => p.sesiId === 'se-1').length);
	const se2Needed = Math.max(0, TARGET_PENUGASAN_PER_SESI - penugasanList.filter((p) => p.sesiId === 'se-2').length);
	const standarByJabatan = new Map(standarList.map((s) => [s.jabatanId, s]));
	const generatedPenugasan: Penugasan[] = [];
	let asnIdx = 21;
	for (const [sesiId, needed] of [['se-1', se1Needed], ['se-2', se2Needed]] as const) {
		for (let k = 0; k < needed; k++, asnIdx++) {
			const a = generatedAsn(asnIdx);
			asnList.push(a);
			generatedPenugasan.push({
				id: `p-gen-${asnIdx}`,
				sesiId,
				asnId: a.id,
				penilaiId: asnIdx % 2 === 0 ? 'u-1' : 'u-2',
				standarSnapshotId: a.jabatanId ? standarByJabatan.get(a.jabatanId)?.id ?? 's-1' : 's-1',
				asnSnapshot: snapshotOf(a),
				status: 'belum',
				inputLocked: false
			});
		}
	}
	penugasanList.push(...generatedPenugasan);

	await chunkInsert(db, s.pengguna, penggunaList.map((u) => ({ id: u.id, nama: u.nama, role: u.role })));
	await chunkInsert(
		db,
		s.asn,
		asnList.map((a) => ({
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
		}))
	);
	await chunkInsert(
		db,
		s.sesi,
		sesiList.map((se) => ({
			id: se.id,
			nama: se.nama,
			periode: se.periode,
			status: se.status,
			createdAt: se.createdAt,
			finalizedAt: se.finalizedAt,
			bobotDimensi: se.bobotDimensi
		}))
	);
	await chunkInsert(
		db,
		s.penugasan,
		penugasanList.map((p) => ({
			id: p.id,
			sesiId: p.sesiId,
			asnId: p.asnId,
			penilaiId: p.penilaiId,
			standarSnapshotId: p.standarSnapshotId,
			asnSnapshot: p.asnSnapshot,
			status: p.status,
			inputLocked: p.inputLocked
		}))
	);

	// Generate complete Penilaian rows for every penugasan (varied but deterministic)
	const asnById = new Map(asnList.map((a) => [a.id, a]));
	const standarById = new Map(standarList.map((s) => [s.id, s]));
	const penilaianKompetensiRows: typeof s.penilaianKompetensi.$inferInsert[] = [];
	const penilaianDiklatRows: typeof s.penilaianDiklat.$inferInsert[] = [];
	const penilaianSyaratRows: typeof s.penilaianSyarat.$inferInsert[] = [];
	const penilaianPotensiRows: typeof s.penilaianPotensi.$inferInsert[] = [];
	for (const [pi, p] of penugasanList.entries()) {
		const std = standarById.get(p.standarSnapshotId) ?? standarList[0];
		const asn = asnById.get(p.asnId) ?? asnList[0];
		const tier = pi % 3;
		const standarNilai = new Map(std.overrides.map((o) => [o.kompetensiId, o.nilaiStandard]));

		for (const b of std.bidangs) {
			const wajibIdx = LEVEL_BIDANG_ORDER.indexOf(b.levelWajib);
			const delta = BIDANG_LEVEL_DELTA[tier][pi % 4];
			const level: LevelBidang = LEVEL_BIDANG_ORDER[Math.min(3, Math.max(0, wajibIdx + delta))];
			const label = compareBidang(level, b.levelWajib);
			penilaianKompetensiRows.push({
				id: `pk-${p.id}-${b.kompetensiId}`,
				penugasanId: p.id,
				kompetensiId: b.kompetensiId,
				kategori: 'bidang',
				skor: level,
				label,
				nilaiKonversi: bidangNilai(label),
				alasan: null,
				deskripsi: bidangDeskripsi(b.kompetensiId, label)
			});
		}

		for (const m of manajerial) {
			const nilaiStandard = standarNilai.get(m.id) ?? 4;
			const delta = SKOR_DELTA[tier][pi % 4];
			const skor = Math.round(Math.min(5, Math.max(1, nilaiStandard + delta)));
			const label = compareManajerial(skor, nilaiStandard);
			penilaianKompetensiRows.push({
				id: `pk-${p.id}-${m.id}`,
				penugasanId: p.id,
				kompetensiId: m.id,
				kategori: 'manajerial',
				skor,
				label,
				nilaiKonversi: manajerialNilai(label),
				alasan: null
			});
		}

		for (const t of tigaEnamNol) {
			const nilaiStandard = standarNilai.get(t.id) ?? 4;
			const delta = SKOR_DELTA[(tier + 1) % 3][(pi + 1) % 4];
			const skor = roundHalf(Math.min(5, Math.max(1, nilaiStandard + delta)));
			const label = compareManajerial(skor, nilaiStandard);
			penilaianKompetensiRows.push({
				id: `pk-${p.id}-${t.id}`,
				penugasanId: p.id,
				kompetensiId: t.id,
				kategori: '360',
				skor,
				label,
				nilaiKonversi: manajerialNilai(label),
				alasan: null
			});
		}

		for (const d of std.diklats) {
			const skala: SkalaDiklat = isDiklatEmpty(d) ? 'empty' : DIKLAT_SCALES[tier][pi % 3];
			penilaianDiklatRows.push({
				id: `pd-${p.id}-${d.jenis}`,
				penugasanId: p.id,
				jenis: d.jenis,
				skalaNilai: skala,
				nilaiKonversi: diklatNilai(skala),
				catatan: null,
				deskripsi: diklatDeskripsi(d.jenis, skala)
			});
		}

		for (const sy of std.syarats) {
			let skala: SkalaSyarat;
			if (sy.item === 'pengalaman' || sy.item === 'bidangIlmu') {
				skala = SYARAT_MANUAL_SCALES[tier][pi % 2];
			} else if (sy.item === 'pangkat') {
				skala = compareAsnPangkat(asn, sy.nilai);
			} else if (sy.item === 'jenjangPendidikan') {
				skala = compareJenjang(asn.pendidikanTerakhir, sy.nilai);
			} else {
				skala = comparePredikatSKP(asn.kategoriNilaiSKP, sy.nilai);
			}
			penilaianSyaratRows.push({
				id: `ps-${p.id}-${sy.item}`,
				penugasanId: p.id,
				item: sy.item,
				skalaNilai: skala,
				nilaiKonversi: syaratNilai(sy.item, skala),
				catatan: null,
				deskripsi: syaratDeskripsi(sy.item, skala)
			});
		}

		// Seed Potensi ratings with high variance (3 tier base anchors + sine wave offsets)
		const BASE_BY_TIER = [85, 70, 55];
		const potensiItems = {} as Record<PotensiItemKey, number>;
		for (let ki = 0; ki < POTENSI_ITEM_KEYS.length; ki++) {
			const key = POTENSI_ITEM_KEYS[ki];
			const baseAnchor = BASE_BY_TIER[tier];
			const wave = Math.round(14 * Math.sin((pi + 1) * 0.7 + (ki + 1) * 0.5));
			const itemVal = Math.min(100, Math.max(35, baseAnchor + wave));
			potensiItems[key] = itemVal;
		}
		const { skor: potensiSkor } = scorePotensi(potensiItems);
		penilaianPotensiRows.push({
			id: `pp-${p.id}`,
			penugasanId: p.id,
			items: potensiItems,
			skor: potensiSkor
		});
	}

	await chunkInsert(db, s.penilaianKompetensi, penilaianKompetensiRows);
	await chunkInsert(db, s.penilaianDiklat, penilaianDiklatRows);
	await chunkInsert(db, s.penilaianSyarat, penilaianSyaratRows);
	await chunkInsert(db, s.penilaianPotensi, penilaianPotensiRows);

	return {
		db,
		kompetensi: kompetensiList,
		kelompok: kelompokList,
		jabatan: jabatanList,
		standar: standarList,
		asn: asnList,
		sesi: sesiList,
		penugasan: penugasanList,
		pengguna: penggunaList,
		jabatanTanpaStandar: jabatanList.find((j) => j.id === 'j-99') ?? jabatanList[50]
	};
}
