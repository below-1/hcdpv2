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
		{ id: 'se-2', nama: 'Sesi Penilaian 2026-2', periode: '2026', status: 'draft', createdAt: '2026-08-03T00:00:00.000Z', finalizedAt: null }
	];
	for (const s of sesiList) db.sesi.set(s.id, s);

	const penugasanList: Penugasan[] = [
		{ id: 'p-1', sesiId: 'se-1', asnId: 'a-1', penilaiId: 'u-1', standarSnapshotId: 's-1', asnSnapshot: snapshotOf(asnList[0]), status: 'belum', inputLocked: false },
		{ id: 'p-2', sesiId: 'se-1', asnId: 'a-2', penilaiId: 'u-1', standarSnapshotId: 's-2', asnSnapshot: snapshotOf(asnList[1]), status: 'disubmit', inputLocked: false },
		{ id: 'p-3', sesiId: 'se-2', asnId: 'a-3', penilaiId: 'u-2', standarSnapshotId: 's-1', asnSnapshot: snapshotOf(asnList[2]), status: 'belum', inputLocked: false }
	];
	for (const p of penugasanList) db.penugasan.set(p.id, p);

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
