import type { Jabatan } from '@hcdp/domain';

export const seedJabatanList: Jabatan[] = [
	// Pelaksana (j-1 .. j-20) -> kel-1
	{ id: 'j-1', kode: '1', nama: 'Analis Layanan Umum', kelompokJabatanId: 'kel-1', autoCreated: false },
	{ id: 'j-2', kode: '2', nama: 'Analis Pelanggaran Disiplin', kelompokJabatanId: 'kel-1', autoCreated: false },
	{ id: 'j-3', kode: '3', nama: 'Analis Pengembangan Karir', kelompokJabatanId: 'kel-1', autoCreated: false },
	{ id: 'j-4', kode: '4', nama: 'Pengadministrasi Perkantoran', kelompokJabatanId: 'kel-1', autoCreated: false },
	{ id: 'j-5', kode: '5', nama: 'Pengolah Data dan Informasi', kelompokJabatanId: 'kel-1', autoCreated: false },
	{ id: 'j-6', kode: '6', nama: 'Pengelola Keuangan', kelompokJabatanId: 'kel-1', autoCreated: false },
	{ id: 'j-7', kode: '7', nama: 'Pengelola Pengadaan Barang/Jasa', kelompokJabatanId: 'kel-1', autoCreated: false },
	{ id: 'j-8', kode: '8', nama: 'Pengelola Kepegawaian', kelompokJabatanId: 'kel-1', autoCreated: false },
	{ id: 'j-9', kode: '9', nama: 'Pengatur Lalu Lintas', kelompokJabatanId: 'kel-1', autoCreated: false },
	{ id: 'j-10', kode: '10', nama: 'Operator Komputer', kelompokJabatanId: 'kel-1', autoCreated: false },
	{ id: 'j-11', kode: '11', nama: 'Teknisi Sarana dan Prasarana', kelompokJabatanId: 'kel-1', autoCreated: false },
	{ id: 'j-12', kode: '12', nama: 'Pengumpul Data Statistik', kelompokJabatanId: 'kel-1', autoCreated: false },
	{ id: 'j-13', kode: '13', nama: 'Pengelola Tata Naskah', kelompokJabatanId: 'kel-1', autoCreated: false },
	{ id: 'j-14', kode: '14', nama: 'Pengagendik dan Ekspedisi', kelompokJabatanId: 'kel-1', autoCreated: false },
	{ id: 'j-15', kode: '15', nama: 'Pengelola Bantuan Hukum', kelompokJabatanId: 'kel-1', autoCreated: false },
	{ id: 'j-16', kode: '16', nama: 'Petugas Protokol', kelompokJabatanId: 'kel-1', autoCreated: false },
	{ id: 'j-17', kode: '17', nama: 'Pengelola Sistem Informasi', kelompokJabatanId: 'kel-1', autoCreated: false },
	{ id: 'j-18', kode: '18', nama: 'Pengolah Informasi Publik', kelompokJabatanId: 'kel-1', autoCreated: false },
	{ id: 'j-19', kode: '19', nama: 'Pengelola Barang Milik Negara', kelompokJabatanId: 'kel-1', autoCreated: false },
	{ id: 'j-20', kode: '20', nama: 'Petugas Pelayanan Informasi', kelompokJabatanId: 'kel-1', autoCreated: false },

	// Fungsional (j-21 .. j-40) -> kel-2 (Ahli Pertama) / kel-3 (Ahli Muda) / kel-4 (Ahli Madya)
	{ id: 'j-21', kode: '21', nama: 'Pranata Komputer Ahli Pertama', kelompokJabatanId: 'kel-2', autoCreated: false },
	{ id: 'j-22', kode: '22', nama: 'Arsiparis Ahli Muda', kelompokJabatanId: 'kel-3', autoCreated: false },
	{ id: 'j-23', kode: '23', nama: 'Analis Kebijakan Ahli Pertama', kelompokJabatanId: 'kel-2', autoCreated: false },
	{ id: 'j-24', kode: '24', nama: 'Perencana Ahli Muda', kelompokJabatanId: 'kel-3', autoCreated: false },
	{ id: 'j-25', kode: '25', nama: 'Auditor Ahli Muda', kelompokJabatanId: 'kel-3', autoCreated: false },
	{ id: 'j-26', kode: '26', nama: 'Analis SDM Aparatur Ahli Pertama', kelompokJabatanId: 'kel-2', autoCreated: false },
	{ id: 'j-27', kode: '27', nama: 'Assessor SDM Aparatur Ahli Muda', kelompokJabatanId: 'kel-3', autoCreated: false },
	{ id: 'j-28', kode: '28', nama: 'Pranata Humas Ahli Pertama', kelompokJabatanId: 'kel-2', autoCreated: false },
	{ id: 'j-29', kode: '29', nama: 'Pengawas Pemerintahan Ahli Madya', kelompokJabatanId: 'kel-4', autoCreated: false },
	{ id: 'j-30', kode: '30', nama: 'Penerjemah Ahli Pertama', kelompokJabatanId: 'kel-2', autoCreated: false },
	{ id: 'j-31', kode: '31', nama: 'Statistisi Ahli Muda', kelompokJabatanId: 'kel-3', autoCreated: false },
	{ id: 'j-32', kode: '32', nama: 'Widyaiswara Ahli Madya', kelompokJabatanId: 'kel-4', autoCreated: false },
	{ id: 'j-33', kode: '33', nama: 'Pustakawan Ahli Muda', kelompokJabatanId: 'kel-3', autoCreated: false },
	{ id: 'j-34', kode: '34', nama: 'Perancang Peraturan Perundang-undangan Ahli Muda', kelompokJabatanId: 'kel-3', autoCreated: false },
	{ id: 'j-35', kode: '35', nama: 'Pengelola Pengadaan Barang/Jasa Ahli Pertama', kelompokJabatanId: 'kel-2', autoCreated: false },
	{ id: 'j-36', kode: '36', nama: 'Administrator Kesehatan Ahli Muda', kelompokJabatanId: 'kel-3', autoCreated: false },
	{ id: 'j-37', kode: '37', nama: 'Epidemiolog Kesehatan Ahli Pertama', kelompokJabatanId: 'kel-2', autoCreated: false },
	{ id: 'j-38', kode: '38', nama: 'Dokter Ahli Madya', kelompokJabatanId: 'kel-4', autoCreated: false },
	{ id: 'j-39', kode: '39', nama: 'Guru Ahli Madya', kelompokJabatanId: 'kel-4', autoCreated: false },
	{ id: 'j-40', kode: '40', nama: 'Instruktur Ahli Pertama', kelompokJabatanId: 'kel-2', autoCreated: false },

	// Manajerial (j-41 .. j-50) -> kel-3 / kel-4
	{ id: 'j-41', kode: '41', nama: 'Kepala Subbagian Tata Usaha', kelompokJabatanId: 'kel-3', autoCreated: false },
	{ id: 'j-42', kode: '42', nama: 'Kepala Subbagian Keuangan & Kepegawaian', kelompokJabatanId: 'kel-3', autoCreated: false },
	{ id: 'j-43', kode: '43', nama: 'Kepala Bidang Pengembangan ASN', kelompokJabatanId: 'kel-4', autoCreated: false },
	{ id: 'j-44', kode: '44', nama: 'Kepala Bidang Penilaian Kinerja', kelompokJabatanId: 'kel-4', autoCreated: false },
	{ id: 'j-45', kode: '45', nama: 'Kepala Pusat Data dan Informasi', kelompokJabatanId: 'kel-4', autoCreated: false },
	{ id: 'j-46', kode: '46', nama: 'Kepala Bagian Hukum & Organisasi', kelompokJabatanId: 'kel-4', autoCreated: false },
	{ id: 'j-47', kode: '47', nama: 'Kepala Dinas Kebudayaan', kelompokJabatanId: 'kel-4', autoCreated: false },
	{ id: 'j-48', kode: '48', nama: 'Director Pengawasan Internal', kelompokJabatanId: 'kel-4', autoCreated: false },
	{ id: 'j-49', kode: '49', nama: 'Kepala Subdirektori Manajemen Talenta', kelompokJabatanId: 'kel-3', autoCreated: false },
	{ id: 'j-50', kode: '50', nama: 'Kepala Seksi Pelayanan Publik', kelompokJabatanId: 'kel-3', autoCreated: false },

	// Unassigned Jabatan tanpa standar (BLOCKED test case for a-4)
	{ id: 'j-99', kode: '99', nama: 'Analis Kebijakan Baru', kelompokJabatanId: null, autoCreated: true }
];
