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
	Standar,
	StandarKompetensiOverride
} from '@hcdp/domain';
import type { KategoriKompetensi, LevelBidang, TingkatKepentingan } from '@hcdp/domain';
import { diklatDeskripsi } from '@hcdp/domain';
import { MemoryDb } from './infra/memory';

export interface SeedResult {
	db: MemoryDb;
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

function kompetensi(kategori: KategoriKompetensi, kode: number, nama: string): Kompetensi {
	return { id: `k-${kategori}-${kode}`, kategori, kode, nama };
}

function defaultSet(kelompokId: string, manajerial: Kompetensi[], tigaEnamNol: Kompetensi[], nilai: number): KelompokKompetensi[] {
	return [
		...manajerial.map((m) => ({ id: `kk-${kelompokId}-${m.id}`, kelompokJabatanId: kelompokId, kompetensiId: m.id, kategori: 'manajerial' as const, nilaiStandard: nilai })),
		...tigaEnamNol.map((m) => ({ id: `kk-${kelompokId}-${m.id}`, kelompokJabatanId: kelompokId, kompetensiId: m.id, kategori: '360' as const, nilaiStandard: nilai }))
	];
}

export function createSeed(): SeedResult {
	const db = new MemoryDb();

	const bidang = BIDANG.map((nama, i) => kompetensi('bidang', i + 1, nama));
	const manajerial = MANAJERIAL.map((nama, i) => kompetensi('manajerial', i + 1, nama));
	const tigaEnamNol = MANAJERIAL.map((nama, i) => kompetensi('360', i + 1, nama));
	const kompetensiList = [...bidang, ...manajerial, ...tigaEnamNol];
	for (const k of kompetensiList) db.kompetensi.set(k.id, k);

	const kelompokList: KelompokJabatan[] = [
		{ id: 'kel-1', nama: 'Pelaksana', defaultKompetensi: defaultSet('kel-1', manajerial, tigaEnamNol, 4) },
		{ id: 'kel-2', nama: 'Ahli Pertama', defaultKompetensi: defaultSet('kel-2', manajerial, tigaEnamNol, 4) },
		{ id: 'kel-3', nama: 'Ahli Muda', defaultKompetensi: defaultSet('kel-3', manajerial, tigaEnamNol, 3.5) },
		{ id: 'kel-4', nama: 'Ahli Madya', defaultKompetensi: defaultSet('kel-4', manajerial, tigaEnamNol, 3.5) }
	];
	for (const k of kelompokList) db.kelompokJabatan.set(k.id, k);

	const jabatanList: Jabatan[] = [
		{ id: 'j-1', kode: '1', nama: 'Analis Layanan Umum', kelompokJabatanId: 'kel-1', autoCreated: false },
		{ id: 'j-2', kode: '2', nama: 'Analis Pelanggaran Disiplin', kelompokJabatanId: 'kel-1', autoCreated: false },
		{ id: 'j-3', kode: '3', nama: 'Analis Pengembangan Karir', kelompokJabatanId: 'kel-1', autoCreated: false },
		{ id: 'j-4', kode: '4', nama: 'Pengadministrasi Umum', kelompokJabatanId: 'kel-1', autoCreated: false },
		{ id: 'j-5', kode: '5', nama: 'Arsiparis Ahli Muda', kelompokJabatanId: 'kel-3', autoCreated: false },
		{ id: 'j-99', kode: '99', nama: 'Analis Kebijakan Baru', kelompokJabatanId: null, autoCreated: true }
	];
	for (const j of jabatanList) db.jabatan.set(j.id, j);

	function levelUntuk(kode: number): LevelBidang {
		const levels: LevelBidang[] = ['BAIK SEKALI', 'BAIK', 'BAIK', 'CUKUP', 'CUKUP', 'CUKUP', 'KURANG', 'KURANG'];
		return levels[(kode - 1) % levels.length];
	}

	const diklatKepentingan: TingkatKepentingan = 'Penting';
	const mutlak: TingkatKepentingan = 'Mutlak';

	function overridesFor(kelompok: KelompokJabatan, standarId: string): StandarKompetensiOverride[] {
		return kelompok.defaultKompetensi.map((kk) => ({
			id: `so-${standarId}-${kk.kompetensiId}`,
			standarId,
			kompetensiId: kk.kompetensiId,
			kategori: kk.kategori,
			nilaiStandard: kk.nilaiStandard
		}));
	}

	const overridesS1 = overridesFor(kelompokList[0], 's-1');
	const overridesS2 = overridesFor(kelompokList[0], 's-2');

	const standarList: Standar[] = [
		{
			id: 's-1',
			jabatanId: 'j-1',
			versi: 1,
			aktif: true,
			ikhtisar: 'Melakukan kegiatan pengumpulan, pengklasifikasian dan penelaahan di bidang layanan umum.',
			urusanPemerintah: 'Tata Usaha',
			createdAt: '2026-08-01T00:00:00.000Z',
			bidangs: bidang.map((b, i) => ({
				id: `sb-1-${b.id}`,
				standarId: 's-1',
				kompetensiId: b.id,
				levelWajib: levelUntuk(i + 1)
			})),
			diklats: [
				{ id: 'sd-1-teknis', standarId: 's-1', jenis: 'teknis', modeKonten: 'daftar', daftar: ['Pelayanan Prima', 'Teknologi Informasi'], deskripsi: null, kepentingan: diklatKepentingan },
				{ id: 'sd-1-manajerial', standarId: 's-1', jenis: 'manajerial', modeKonten: 'daftar', daftar: ['Diklatpim IV'], deskripsi: null, kepentingan: diklatKepentingan },
				{ id: 'sd-1-fungsional', standarId: 's-1', jenis: 'fungsional', modeKonten: 'daftar', daftar: [], deskripsi: null, kepentingan: mutlak }
			],
			syarats: [
				{ id: 'ss-1-pengalaman', standarId: 's-1', item: 'pengalaman', nilai: 'Pengalaman Kepegawaian', kepentingan: diklatKepentingan },
				{ id: 'ss-1-pangkat', standarId: 's-1', item: 'pangkat', nilai: 'Penata Muda', kepentingan: diklatKepentingan },
				{ id: 'ss-1-pendidikan', standarId: 's-1', item: 'jenjangPendidikan', nilai: 'S1/D4', kepentingan: diklatKepentingan },
				{ id: 'ss-1-bidangIlmu', standarId: 's-1', item: 'bidangIlmu', nilai: 'Manajemen/Ekonomi/Administrasi', kepentingan: diklatKepentingan },
				{ id: 'ss-1-predikat', standarId: 's-1', item: 'predikatSKP', nilai: 'Baik', kepentingan: diklatKepentingan }
			],
			overrides: overridesS1
		},
		{
			id: 's-2',
			jabatanId: 'j-2',
			versi: 1,
			aktif: true,
			ikhtisar: 'Melakukan kegiatan penelaahan di bidang pelanggaran disiplin.',
			urusanPemerintah: 'Pengawasan',
			createdAt: '2026-08-01T00:00:00.000Z',
			bidangs: bidang.map((b, i) => ({
				id: `sb-2-${b.id}`,
				standarId: 's-2',
				kompetensiId: b.id,
				levelWajib: i % 2 === 0 ? 'CUKUP' : 'BAIK'
			})),
			diklats: [
				{ id: 'sd-2-teknis', standarId: 's-2', jenis: 'teknis', modeKonten: 'daftar', daftar: ['Manajemen Kepegawaian', 'Teknologi Informasi'], deskripsi: null, kepentingan: diklatKepentingan },
				{ id: 'sd-2-manajerial', standarId: 's-2', jenis: 'manajerial', modeKonten: 'daftar', daftar: [], deskripsi: null, kepentingan: diklatKepentingan },
				{ id: 'sd-2-fungsional', standarId: 's-2', jenis: 'fungsional', modeKonten: 'daftar', daftar: [], deskripsi: null, kepentingan: mutlak }
			],
			syarats: [
				{ id: 'ss-2-pengalaman', standarId: 's-2', item: 'pengalaman', nilai: 'Pengalaman Kepegawaian', kepentingan: diklatKepentingan },
				{ id: 'ss-2-pangkat', standarId: 's-2', item: 'pangkat', nilai: 'Penata Muda', kepentingan: diklatKepentingan },
				{ id: 'ss-2-pendidikan', standarId: 's-2', item: 'jenjangPendidikan', nilai: 'S1/D4', kepentingan: diklatKepentingan },
				{ id: 'ss-2-bidangIlmu', standarId: 's-2', item: 'bidangIlmu', nilai: 'Manajemen/Ekonomi/Administrasi', kepentingan: diklatKepentingan },
				{ id: 'ss-2-predikat', standarId: 's-2', item: 'predikatSKP', nilai: 'Baik', kepentingan: diklatKepentingan }
			],
			overrides: overridesS2
		}
	];
	for (const s of standarList) db.standar.set(s.id, s);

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
		asn('a-3', '197905012007011002', 'Agus Wibowo', 'j-1', {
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
		asn('a-5', '198807212010122005', 'Rina Marlina', 'j-1', {
			pangkat: 'Pengatur Muda',
			golonganRuang: 'X',
			pendidikanTerakhir: 'TK',
			bidangKeilmuan: 'Akuntansi',
			kategoriNilaiSKP: null
		}),
		asn('a-6', '199104122014031002', 'Eko Prasetyo', 'j-1', {
			pangkat: 'Penata Muda',
			golonganRuang: 'IId',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Teknik Informatika',
			diklatTeknis: ['Teknologi Informasi'],
			pengalamanJabatan: '4 tahun di bidang sistem informasi',
			kategoriNilaiSKP: 'Baik',
			predikatKinerja: 'Sesuai Ekspektasi'
		}),
		asn('a-7', '198708232011012004', 'Fitri Handayani', 'j-2', {
			pangkat: 'Penata',
			golonganRuang: 'IIIb',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Hukum',
			diklatTeknis: ['Manajemen Kepegawaian'],
			pengalamanJabatan: '6 tahun di bidang hukum & pengawasan',
			kategoriNilaiSKP: 'Sangat Baik',
			predikatKinerja: 'Diatas Ekspektasi'
		}),
		asn('a-8', '199302142016021001', 'Hendra Wijaya', 'j-3', {
			pangkat: 'Pengatur Tingkat I',
			golonganRuang: 'IIc',
			pendidikanTerakhir: 'D3',
			bidangKeilmuan: 'Manajemen',
			diklatTeknis: [],
			pengalamanJabatan: '2 tahun di bidang SDM',
			kategoriNilaiSKP: 'Butuh Perbaikan',
			predikatKinerja: 'Perlu Perbaikan'
		}),
		asn('a-9', '199511052018012002', 'Indah Permata', 'j-4', {
			pangkat: 'Pengatur Muda',
			golonganRuang: 'IIa',
			pendidikanTerakhir: 'SLTA',
			bidangKeilmuan: 'Administrasi',
			diklatTeknis: ['Pelayanan Prima'],
			pengalamanJabatan: '3 tahun di umum',
			kategoriNilaiSKP: 'Baik',
			predikatKinerja: 'Sesuai Ekspektasi'
		}),
		asn('a-10', '198206182005011003', 'Joko Widodo', 'j-5', {
			pangkat: 'Pembina',
			golonganRuang: 'IVa',
			pendidikanTerakhir: 'S2',
			bidangKeilmuan: 'Kearsipan',
			diklatTeknis: ['Manajemen Kearsipan'],
			diklatManajerial: ['Diklatpim III'],
			pengalamanJabatan: '12 tahun sebagai kearsipan',
			kategoriNilaiSKP: 'Sangat Baik',
			predikatKinerja: 'Diatas Ekspektasi'
		}),
		asn('a-11', '198909122012042006', 'Kartika Putri', 'j-1', {
			pangkat: 'Penata Muda Tingkat I',
			golonganRuang: 'IIIa',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Administrasi Publik',
			diklatTeknis: ['Pelayanan Prima'],
			pengalamanJabatan: '4 tahun di bidang tata usaha',
			kategoriNilaiSKP: 'Baik',
			predikatKinerja: 'Sesuai Ekspektasi'
		}),
		asn('a-12', '198403252008021004', 'Lukman Hakim', 'j-2', {
			pangkat: 'Penata Tingkat I',
			golonganRuang: 'IIIc',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Hukum Administrasi Negara',
			diklatTeknis: ['Audit Investigasi'],
			pengalamanJabatan: '8 tahun di bidang pelanggaran disiplin',
			kategoriNilaiSKP: 'Baik',
			predikatKinerja: 'Sesuai Ekspektasi'
		}),
		asn('a-13', '199201302015032001', 'Maya Sari', 'j-3', {
			pangkat: 'Penata Muda',
			golonganRuang: 'IIIa',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Psikologi',
			diklatTeknis: ['Assessment Center'],
			pengalamanJabatan: '5 tahun di pengembangan karir',
			kategoriNilaiSKP: 'Sangat Baik',
			predikatKinerja: 'Diatas Ekspektasi'
		}),
		asn('a-14', '199407152017041003', 'Ahmad Fauzi', 'j-4', {
			pangkat: 'Pengatur',
			golonganRuang: 'IIc',
			pendidikanTerakhir: 'D3',
			bidangKeilmuan: 'Sekretaris',
			diklatTeknis: ['Pengelolaan Surat & Arsip'],
			pengalamanJabatan: '4 tahun di pengadministrasian umum',
			kategoriNilaiSKP: 'Baik',
			predikatKinerja: 'Sesuai Ekspektasi'
		}),
		asn('a-15', '198610102009032005', 'Nurul Hidayah', 'j-5', {
			pangkat: 'Penata',
			golonganRuang: 'IIIb',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Ilmu Perpustakaan & Informasi',
			diklatTeknis: ['Digitalisasi Dokumentasi'],
			pengalamanJabatan: '7 tahun di pengarsipan',
			kategoriNilaiSKP: 'Baik',
			predikatKinerja: 'Sesuai Ekspektasi'
		}),
		asn('a-16', '197804122002121001', 'Bambang Haryanto', 'j-1', {
			pangkat: 'Pembina Tingkat I',
			golonganRuang: 'IVb',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Ekonomi Pembangunan',
			diklatTeknis: ['Perencanaan Strategis'],
			diklatManajerial: ['Diklatpim II'],
			pengalamanJabatan: '15 tahun di bidang manajemen publik',
			kategoriNilaiSKP: 'Sangat Baik',
			predikatKinerja: 'Diatas Ekspektasi'
		}),
		asn('a-17', '199008082014022003', 'Christine Wijaya', 'j-2', {
			pangkat: 'Penata Muda',
			golonganRuang: 'IIIa',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Manajemen Keuangan',
			diklatTeknis: ['Pengawasan Internal'],
			pengalamanJabatan: '3 tahun di disiplin & kepatuhan',
			kategoriNilaiSKP: 'Baik',
			predikatKinerja: 'Sesuai Ekspektasi'
		}),
		asn('a-18', '198312012007011005', 'Dedi Supriadi', 'j-3', {
			pangkat: 'Pembina',
			golonganRuang: 'IVa',
			pendidikanTerakhir: 'S2',
			bidangKeilmuan: 'Manajemen SDM',
			diklatTeknis: ['Manajemen Talenta'],
			diklatManajerial: ['Diklatpim III'],
			pengalamanJabatan: '10 tahun di pengembangan karir',
			kategoriNilaiSKP: 'Sangat Baik',
			predikatKinerja: 'Diatas Ekspektasi'
		}),
		asn('a-19', '199605202019012001', 'Endang Kurnia', 'j-4', {
			pangkat: 'Pengatur Muda Tingkat I',
			golonganRuang: 'IIb',
			pendidikanTerakhir: 'SLTA',
			bidangKeilmuan: 'IPS',
			diklatTeknis: [],
			pengalamanJabatan: '2 tahun di pengadministrasian',
			kategoriNilaiSKP: 'Butuh Perbaikan',
			predikatKinerja: 'Perlu Perbaikan'
		}),
		asn('a-20', '199103142015031004', 'Farhan Saputra', 'j-5', {
			pangkat: 'Penata Muda',
			golonganRuang: 'IIIa',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Ilmu Komunikasi',
			diklatTeknis: ['Manajemen Informasi & Publikasi'],
			pengalamanJabatan: '4 tahun di bidang kearsipan & informasi',
			kategoriNilaiSKP: 'Baik',
			predikatKinerja: 'Sesuai Ekspektasi'
		})
	];
	for (const a of asnList) db.asn.set(a.id, a);

	const penggunaList: Pengguna[] = [
		{ id: 'u-admin', nama: 'Admin Utama', role: 'admin' },
		{ id: 'u-1', nama: 'Siti Penilai', role: 'penilai' },
		{ id: 'u-2', nama: 'Budi Penilai', role: 'penilai' },
		{ id: 'u-3', nama: 'Dewi Pengguna', role: 'asn' }
	];
	for (const u of penggunaList) db.pengguna.set(u.id, u);

	const sesiList: Sesi[] = [
		{ id: 'se-1', nama: 'Sesi Penilaian 2026-1', periode: '2026', status: 'aktif', createdAt: '2026-08-02T00:00:00.000Z', finalizedAt: null },
		{ id: 'se-2', nama: 'Sesi Penilaian 2026-2', periode: '2026', status: 'aktif', createdAt: '2026-08-03T00:00:00.000Z', finalizedAt: null }
	];
	for (const s of sesiList) db.sesi.set(s.id, s);

	const penugasanList: Penugasan[] = [
		// Sesi se-1 (2 penugasans: 1 belum, 1 disubmit)
		{ id: 'p-1', sesiId: 'se-1', asnId: 'a-1', penilaiId: 'u-1', standarSnapshotId: 's-1', asnSnapshot: snapshotOf(asnList[0]), status: 'belum', inputLocked: false },
		{ id: 'p-2', sesiId: 'se-1', asnId: 'a-2', penilaiId: 'u-1', standarSnapshotId: 's-2', asnSnapshot: snapshotOf(asnList[1]), status: 'disubmit', inputLocked: false },

		// Sesi se-2 (18 penugasans: 1 disubmit, 17 belum)
		{ id: 'p-3', sesiId: 'se-2', asnId: 'a-3', penilaiId: 'u-2', standarSnapshotId: 's-1', asnSnapshot: snapshotOf(asnList[2]), status: 'belum', inputLocked: false },
		{ id: 'p-4', sesiId: 'se-2', asnId: 'a-6', penilaiId: 'u-1', standarSnapshotId: 's-1', asnSnapshot: snapshotOf(asnList[5]), status: 'belum', inputLocked: false },
		{ id: 'p-5', sesiId: 'se-2', asnId: 'a-7', penilaiId: 'u-1', standarSnapshotId: 's-2', asnSnapshot: snapshotOf(asnList[6]), status: 'belum', inputLocked: false },
		{ id: 'p-6', sesiId: 'se-2', asnId: 'a-8', penilaiId: 'u-1', standarSnapshotId: 's-1', asnSnapshot: snapshotOf(asnList[7]), status: 'belum', inputLocked: false },
		{ id: 'p-7', sesiId: 'se-2', asnId: 'a-9', penilaiId: 'u-2', standarSnapshotId: 's-1', asnSnapshot: snapshotOf(asnList[8]), status: 'belum', inputLocked: false },
		{ id: 'p-8', sesiId: 'se-2', asnId: 'a-10', penilaiId: 'u-2', standarSnapshotId: 's-2', asnSnapshot: snapshotOf(asnList[9]), status: 'disubmit', inputLocked: false },
		{ id: 'p-9', sesiId: 'se-2', asnId: 'a-11', penilaiId: 'u-2', standarSnapshotId: 's-1', asnSnapshot: snapshotOf(asnList[10]), status: 'belum', inputLocked: false },
		{ id: 'p-10', sesiId: 'se-2', asnId: 'a-12', penilaiId: 'u-2', standarSnapshotId: 's-2', asnSnapshot: snapshotOf(asnList[11]), status: 'belum', inputLocked: false },
		{ id: 'p-11', sesiId: 'se-2', asnId: 'a-13', penilaiId: 'u-2', standarSnapshotId: 's-1', asnSnapshot: snapshotOf(asnList[12]), status: 'belum', inputLocked: false },
		{ id: 'p-12', sesiId: 'se-2', asnId: 'a-14', penilaiId: 'u-1', standarSnapshotId: 's-1', asnSnapshot: snapshotOf(asnList[13]), status: 'belum', inputLocked: false },
		{ id: 'p-13', sesiId: 'se-2', asnId: 'a-15', penilaiId: 'u-1', standarSnapshotId: 's-2', asnSnapshot: snapshotOf(asnList[14]), status: 'belum', inputLocked: false },
		{ id: 'p-14', sesiId: 'se-2', asnId: 'a-16', penilaiId: 'u-1', standarSnapshotId: 's-1', asnSnapshot: snapshotOf(asnList[15]), status: 'belum', inputLocked: false },
		{ id: 'p-15', sesiId: 'se-2', asnId: 'a-17', penilaiId: 'u-2', standarSnapshotId: 's-2', asnSnapshot: snapshotOf(asnList[16]), status: 'belum', inputLocked: false },
		{ id: 'p-16', sesiId: 'se-2', asnId: 'a-18', penilaiId: 'u-2', standarSnapshotId: 's-1', asnSnapshot: snapshotOf(asnList[17]), status: 'belum', inputLocked: false },
		{ id: 'p-17', sesiId: 'se-2', asnId: 'a-19', penilaiId: 'u-2', standarSnapshotId: 's-1', asnSnapshot: snapshotOf(asnList[18]), status: 'belum', inputLocked: false },
		{ id: 'p-18', sesiId: 'se-2', asnId: 'a-20', penilaiId: 'u-2', standarSnapshotId: 's-2', asnSnapshot: snapshotOf(asnList[19]), status: 'belum', inputLocked: false },
		{ id: 'p-19', sesiId: 'se-2', asnId: 'a-5', penilaiId: 'u-1', standarSnapshotId: 's-1', asnSnapshot: snapshotOf(asnList[4]), status: 'belum', inputLocked: false }
	];
	for (const p of penugasanList) db.penugasan.set(p.id, p);

	// Seed populated Penilaian rows for p-1 (draft)
	db.penilaianDiklat.set('pd-p-1-teknis', { id: 'pd-p-1-teknis', penugasanId: 'p-1', jenis: 'teknis', skalaNilai: 'Relevan', nilaiKonversi: 3, catatan: null, deskripsi: diklatDeskripsi('teknis', 'Relevan') });
	db.penilaianDiklat.set('pd-p-1-manajerial', { id: 'pd-p-1-manajerial', penugasanId: 'p-1', jenis: 'manajerial', skalaNilai: 'Sesuai', nilaiKonversi: 4, catatan: null, deskripsi: diklatDeskripsi('manajerial', 'Sesuai') });
	db.penilaianDiklat.set('pd-p-1-fungsional', { id: 'pd-p-1-fungsional', penugasanId: 'p-1', jenis: 'fungsional', skalaNilai: 'empty', nilaiKonversi: 0, catatan: null, deskripsi: null });

	// Seed complete Penilaian rows for p-2 (disubmit)
	db.penilaianDiklat.set('pd-p-2-teknis', { id: 'pd-p-2-teknis', penugasanId: 'p-2', jenis: 'teknis', skalaNilai: 'Sesuai', nilaiKonversi: 4, catatan: null, deskripsi: diklatDeskripsi('teknis', 'Sesuai') });
	db.penilaianDiklat.set('pd-p-2-manajerial', { id: 'pd-p-2-manajerial', penugasanId: 'p-2', jenis: 'manajerial', skalaNilai: 'empty', nilaiKonversi: 0, catatan: null, deskripsi: null });
	db.penilaianDiklat.set('pd-p-2-fungsional', { id: 'pd-p-2-fungsional', penugasanId: 'p-2', jenis: 'fungsional', skalaNilai: 'empty', nilaiKonversi: 0, catatan: null, deskripsi: null });

	for (const b of standarList[1].bidangs) {
		db.penilaianKompetensi.set(`pk-p-2-${b.kompetensiId}`, { id: `pk-p-2-${b.kompetensiId}`, penugasanId: 'p-2', kompetensiId: b.kompetensiId, kategori: 'bidang', skor: 'CUKUP', label: 'Sesuai Standar', nilaiKonversi: 3, alasan: null });
	}
	for (const m of manajerial) {
		db.penilaianKompetensi.set(`pk-p-2-${m.id}`, { id: `pk-p-2-${m.id}`, penugasanId: 'p-2', kompetensiId: m.id, kategori: 'manajerial', skor: 4, label: 'Sesuai Standar', nilaiKonversi: 3, alasan: null });
	}
	for (const t of tigaEnamNol) {
		db.penilaianKompetensi.set(`pk-p-2-${t.id}`, { id: `pk-p-2-${t.id}`, penugasanId: 'p-2', kompetensiId: t.id, kategori: '360', skor: 4, label: 'Sesuai Standar', nilaiKonversi: 3, alasan: null });
	}
	for (const s of standarList[1].syarats) {
		db.penilaianSyarat.set(`ps-p-2-${s.item}`, { id: `ps-p-2-${s.item}`, penugasanId: 'p-2', item: s.item, skalaNilai: 'Sesuai', nilaiKonversi: 25, catatan: null });
	}

	// Seed complete Penilaian rows for p-8 (disubmit)
	db.penilaianDiklat.set('pd-p-8-teknis', { id: 'pd-p-8-teknis', penugasanId: 'p-8', jenis: 'teknis', skalaNilai: 'Sesuai', nilaiKonversi: 4, catatan: null, deskripsi: diklatDeskripsi('teknis', 'Sesuai') });
	db.penilaianDiklat.set('pd-p-8-manajerial', { id: 'pd-p-8-manajerial', penugasanId: 'p-8', jenis: 'manajerial', skalaNilai: 'Sesuai', nilaiKonversi: 4, catatan: null, deskripsi: diklatDeskripsi('manajerial', 'Sesuai') });
	db.penilaianDiklat.set('pd-p-8-fungsional', { id: 'pd-p-8-fungsional', penugasanId: 'p-8', jenis: 'fungsional', skalaNilai: 'empty', nilaiKonversi: 0, catatan: null, deskripsi: null });

	for (const b of standarList[1].bidangs) {
		db.penilaianKompetensi.set(`pk-p-8-${b.kompetensiId}`, { id: `pk-p-8-${b.kompetensiId}`, penugasanId: 'p-8', kompetensiId: b.kompetensiId, kategori: 'bidang', skor: 'BAIK', label: 'Diatas Standar', nilaiKonversi: 4, alasan: null });
	}
	for (const m of manajerial) {
		db.penilaianKompetensi.set(`pk-p-8-${m.id}`, { id: `pk-p-8-${m.id}`, penugasanId: 'p-8', kompetensiId: m.id, kategori: 'manajerial', skor: 4, label: 'Sesuai Standar', nilaiKonversi: 3, alasan: null });
	}
	for (const t of tigaEnamNol) {
		db.penilaianKompetensi.set(`pk-p-8-${t.id}`, { id: `pk-p-8-${t.id}`, penugasanId: 'p-8', kompetensiId: t.id, kategori: '360', skor: 4, label: 'Sesuai Standar', nilaiKonversi: 3, alasan: null });
	}
	for (const s of standarList[1].syarats) {
		db.penilaianSyarat.set(`ps-p-8-${s.item}`, { id: `ps-p-8-${s.item}`, penugasanId: 'p-8', item: s.item, skalaNilai: 'Sesuai', nilaiKonversi: 25, catatan: null });
	}

	// Seed populated Penilaian rows for p-4 (draft)
	db.penilaianDiklat.set('pd-p-4-teknis', { id: 'pd-p-4-teknis', penugasanId: 'p-4', jenis: 'teknis', skalaNilai: 'Sesuai', nilaiKonversi: 4, catatan: null, deskripsi: diklatDeskripsi('teknis', 'Sesuai') });
	db.penilaianDiklat.set('pd-p-4-manajerial', { id: 'pd-p-4-manajerial', penugasanId: 'p-4', jenis: 'manajerial', skalaNilai: 'Tidak Sesuai', nilaiKonversi: 1, catatan: null, deskripsi: diklatDeskripsi('manajerial', 'Tidak Sesuai') });
	db.penilaianDiklat.set('pd-p-4-fungsional', { id: 'pd-p-4-fungsional', penugasanId: 'p-4', jenis: 'fungsional', skalaNilai: 'empty', nilaiKonversi: 0, catatan: null, deskripsi: null });

	// Seed populated Penilaian rows for p-5 (draft)
	db.penilaianDiklat.set('pd-p-5-teknis', { id: 'pd-p-5-teknis', penugasanId: 'p-5', jenis: 'teknis', skalaNilai: 'something wrong', nilaiKonversi: 1, catatan: 'Dokumen belum terverifikasi', deskripsi: null });
	db.penilaianDiklat.set('pd-p-5-manajerial', { id: 'pd-p-5-manajerial', penugasanId: 'p-5', jenis: 'manajerial', skalaNilai: 'Sesuai', nilaiKonversi: 4, catatan: null, deskripsi: diklatDeskripsi('manajerial', 'Sesuai') });
	db.penilaianDiklat.set('pd-p-5-fungsional', { id: 'pd-p-5-fungsional', penugasanId: 'p-5', jenis: 'fungsional', skalaNilai: 'empty', nilaiKonversi: 0, catatan: null, deskripsi: null });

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
		jabatanTanpaStandar: jabatanList[5]
	};
}
