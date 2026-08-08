import type {
	KelompokJabatan,
	Kompetensi,
	LevelBidang,
	Standar,
	StandarKompetensiOverride,
	TingkatKepentingan
} from '@hcdp/domain';

interface StandarMeta {
	jabatanId: string;
	ikhtisar: string;
	urusanPemerintah: string;
	kelompokId: string;
	diklatTeknis: string[];
	diklatManajerial: string[];
	diklatFungsional: string[];
	pangkat: string;
	pendidikan: string;
	bidangIlmu: string;
}

const META_LIST: StandarMeta[] = [
	// Pelaksana j-1 .. j-20
	{ jabatanId: 'j-1', ikhtisar: 'Melakukan kegiatan pengumpulan, pengklasifikasian dan penelaahan di bidang layanan umum.', urusanPemerintah: 'Tata Usaha', kelompokId: 'kel-1', diklatTeknis: ['Pelayanan Prima', 'Teknologi Informasi'], diklatManajerial: ['Diklatpim IV'], diklatFungsional: [], pangkat: 'Penata Muda', pendidikan: 'S1/D4', bidangIlmu: 'Manajemen/Ekonomi/Administrasi' },
	{ jabatanId: 'j-2', ikhtisar: 'Melakukan kegiatan penelaahan di bidang pelanggaran disiplin aparatur.', urusanPemerintah: 'Pengawasan', kelompokId: 'kel-1', diklatTeknis: ['Manajemen Kepegawaian', 'Audit Investigasi'], diklatManajerial: [], diklatFungsional: [], pangkat: 'Penata Muda', pendidikan: 'S1/D4', bidangIlmu: 'Hukum/Administrasi Negara' },
	{ jabatanId: 'j-3', ikhtisar: 'Melakukan analisis pengumpulan data dan penelaahan pengembangan karir pegawai.', urusanPemerintah: 'Kepegawaian', kelompokId: 'kel-1', diklatTeknis: ['Manajemen Talenta', 'Assessment Center'], diklatManajerial: [], diklatFungsional: [], pangkat: 'Penata Muda', pendidikan: 'S1/D4', bidangIlmu: 'Psikologi/Manajemen SDM' },
	{ jabatanId: 'j-4', ikhtisar: 'Melakukan kegiatan pengadministrasian naskah dinas dan arsip perkantoran.', urusanPemerintah: 'Tata Usaha', kelompokId: 'kel-1', diklatTeknis: ['Pengelolaan Surat & Naskah Dinas', 'Ketik Digital'], diklatManajerial: [], diklatFungsional: [], pangkat: 'Pengatur', pendidikan: 'D3/SLTA', bidangIlmu: 'Administrasi Perkantoran' },
	{ jabatanId: 'j-5', ikhtisar: 'Melakukan pengolahan, penyajian, dan validasi data dan informasi publik.', urusanPemerintah: 'Komunikasi & Informatika', kelompokId: 'kel-1', diklatTeknis: ['Pengolahan Data Basis', 'Visualisasi Data'], diklatManajerial: [], diklatFungsional: [], pangkat: 'Pengatur', pendidikan: 'D3', bidangIlmu: 'Informatika/Statistik' },
	{ jabatanId: 'j-6', ikhtisar: 'Melakukan penatausahaan dan penyusunan laporan pertanggungjawaban keuangan.', urusanPemerintah: 'Keuangan', kelompokId: 'kel-1', diklatTeknis: ['Sistem Informasi Keuangan Daerah', 'Akuntansi Pemerintah'], diklatManajerial: [], diklatFungsional: [], pangkat: 'Pengatur Tingkat I', pendidikan: 'D3/S1', bidangIlmu: 'Akuntansi/Keuangan' },
	{ jabatanId: 'j-7', ikhtisar: 'Melakukan administrasi pengadaan barang dan jasa pemerintah.', urusanPemerintah: 'Pengadaan', kelompokId: 'kel-1', diklatTeknis: ['Sertifikasi Pengadaan Barang/Jasa (PBJ)', 'SPSE Dasar'], diklatManajerial: [], diklatFungsional: [], pangkat: 'Penata Muda', pendidikan: 'S1/D4', bidangIlmu: 'Ekonomi/Teknik/Hukum' },
	{ jabatanId: 'j-8', ikhtisar: 'Melakukan pengelolaan dokumen kepegawaian dan pemutakhiran data SIMPEG.', urusanPemerintah: 'Kepegawaian', kelompokId: 'kel-1', diklatTeknis: ['SIMPEG & SIASN', 'Sistem Pensiun & Kenaikan Pangkat'], diklatManajerial: [], diklatFungsional: [], pangkat: 'Pengatur Tingkat I', pendidikan: 'D3/S1', bidangIlmu: 'Administrasi Negara' },
	{ jabatanId: 'j-9', ikhtisar: 'Melakukan pengaturan, pengawasan, dan pemantauan kelancaran lalu lintas darat.', urusanPemerintah: 'Perhubungan', kelompokId: 'kel-1', diklatTeknis: ['Manajemen Rekayasa Lalu Lintas', 'Keselamatan Jalan'], diklatManajerial: [], diklatFungsional: [], pangkat: 'Pengatur', pendidikan: 'SLTA/D3', bidangIlmu: 'Perhubungan' },
	{ jabatanId: 'j-10', ikhtisar: 'Melakukan perekaman data, pemeliharaan perangkat lunak, dan entry sistem komputer.', urusanPemerintah: 'Komunikasi & Informatika', kelompokId: 'kel-1', diklatTeknis: ['Operator Komputer Tingkat Dasar', 'Troubleshooting Komputer'], diklatManajerial: [], diklatFungsional: [], pangkat: 'Pengatur Muda', pendidikan: 'SLTA/D3', bidangIlmu: 'Teknik Komputer/SMA' },
	{ jabatanId: 'j-11', ikhtisar: 'Melakukan pemeliharaan berkala sarana dan prasarana bangunan gedung kantor.', urusanPemerintah: 'Pekerjaan Umum', kelompokId: 'kel-1', diklatTeknis: ['Pemeliharaan Gedung & Instalasi', 'K3 Perkantoran'], diklatManajerial: [], diklatFungsional: [], pangkat: 'Pengatur', pendidikan: 'SMK/D3', bidangIlmu: 'Teknik Sipil/Elektro' },
	{ jabatanId: 'j-12', ikhtisar: 'Melakukan pengumpulan dan pencatatan sampel data statistik sektor publik.', urusanPemerintah: 'Statistik', kelompokId: 'kel-1', diklatTeknis: ['Survei & Data Enumeration', 'SPSS Dasar'], diklatManajerial: [], diklatFungsional: [], pangkat: 'Pengatur', pendidikan: 'D3', bidangIlmu: 'Statistik/Matematika' },
	{ jabatanId: 'j-13', ikhtisar: 'Melakukan registrasi, pencatatan, dan verifikasi kelengkapan naskah dinas masuk/keluar.', urusanPemerintah: 'Tata Usaha', kelompokId: 'kel-1', diklatTeknis: ['Kearsipan Dinamis', 'Aplikasi Tata Naskah'], diklatManajerial: [], diklatFungsional: [], pangkat: 'Pengatur', pendidikan: 'D3/SLTA', bidangIlmu: 'Sekretaris/Administrasi' },
	{ jabatanId: 'j-14', ikhtisar: 'Melakukan ekspedisi, penyampaian surat dinas, dan pengagendaan naskah resmi.', urusanPemerintah: 'Tata Usaha', kelompokId: 'kel-1', diklatTeknis: ['Manajemen Logistik Ekspedisi', 'Tata Persuratan'], diklatManajerial: [], diklatFungsional: [], pangkat: 'Pengatur Muda', pendidikan: 'SLTA', bidangIlmu: 'Umum' },
	{ jabatanId: 'j-15', ikhtisar: 'Melakukan pengumpulan bahan analisis dan administrasi penyusunan bantuan hukum.', urusanPemerintah: 'Hukum', kelompokId: 'kel-1', diklatTeknis: ['Drafting Legal Opinion', 'Penanganan Litigasi Dasar'], diklatManajerial: [], diklatFungsional: [], pangkat: 'Penata Muda', pendidikan: 'S1', bidangIlmu: 'Hukum' },
	{ jabatanId: 'j-16', ikhtisar: 'Melakukan pengaturan susunan acara keprotokolan dan penyambutan tamu resmi.', urusanPemerintah: 'Protokol', kelompokId: 'kel-1', diklatTeknis: ['Keprotokolan & Master of Ceremony', 'Public Speaking'], diklatManajerial: [], diklatFungsional: [], pangkat: 'Pengatur Tingkat I', pendidikan: 'D3/S1', bidangIlmu: 'Komunikasi/Humas' },
	{ jabatanId: 'j-17', ikhtisar: 'Melakukan pengelolaan pemeliharaan sistem informasi dan manajemen database.', urusanPemerintah: 'Komunikasi & Informatika', kelompokId: 'kel-1', diklatTeknis: ['Database Administration SQL', 'Network Fundamental'], diklatManajerial: [], diklatFungsional: [], pangkat: 'Penata Muda', pendidikan: 'S1/D4', bidangIlmu: 'Sistem Informasi/Informatika' },
	{ jabatanId: 'j-18', ikhtisar: 'Melakukan penyusunan dan pengolahan bahan publikasi serta konten media informasi publik.', urusanPemerintah: 'Komunikasi & Informatika', kelompokId: 'kel-1', diklatTeknis: ['Jurnalistik Perkantoran', 'Desain Grafis & Media Sosial'], diklatManajerial: [], diklatFungsional: [], pangkat: 'Penata Muda', pendidikan: 'S1/D4', bidangIlmu: 'Komunikasi/Jurnalistik' },
	{ jabatanId: 'j-19', ikhtisar: 'Melakukan pendaftaran, pencatatan inventarisasi, dan rekonsiliasi Barang Milik Negara.', urusanPemerintah: 'Keuangan & Aset', kelompokId: 'kel-1', diklatTeknis: ['SIMAK BMN & SIMAN', 'Inventarisasi Aset Negara'], diklatManajerial: [], diklatFungsional: [], pangkat: 'Pengatur Tingkat I', pendidikan: 'D3/S1', bidangIlmu: 'Akuntansi/Manajemen' },
	{ jabatanId: 'j-20', ikhtisar: 'Melakukan pelayanan pemberian informasi dan penanganan pengaduan masyarakat.', urusanPemerintah: 'Pelayanan Publik', kelompokId: 'kel-1', diklatTeknis: ['Service Excellence PPID', 'Penanganan Komplain'], diklatManajerial: [], diklatFungsional: [], pangkat: 'Pengatur', pendidikan: 'D3/SLTA', bidangIlmu: 'Komunikasi/Administrasi' },

	// Fungsional j-21 .. j-40
	{ jabatanId: 'j-21', ikhtisar: 'Melaksanakan kegiatan tata kelola TI, infrastruktur, dan sistem informasi tingkat dasar.', urusanPemerintah: 'Komunikasi & Informatika', kelompokId: 'kel-2', diklatTeknis: ['Software Development Lifecycle', 'Cyber Security Awareness'], diklatManajerial: [], diklatFungsional: ['Jabatan Fungsional Pranata Komputer Ahli Pertama'], pangkat: 'Penata Muda', pendidikan: 'S1/D4', bidangIlmu: 'Teknik Informatika/Ilmu Komputer' },
	{ jabatanId: 'j-22', ikhtisar: 'Melaksanakan kegiatan pengelolaan arsip dinamis, statis, dan pembinaan kearsipan.', urusanPemerintah: 'Kearsipan', kelompokId: 'kel-3', diklatTeknis: ['Digitalisasi & Preservasi Arsip', 'Audit Kearsipan'], diklatManajerial: ['Diklatpim IV'], diklatFungsional: ['Jabatan Fungsional Arsiparis Ahli Muda'], pangkat: 'Penata', pendidikan: 'S1/D4', bidangIlmu: 'Kearsipan/Informasi' },
	{ jabatanId: 'j-23', ikhtisar: 'Melakukan kajian ilmiah dan rekomendasi perumusan kebijakan publik.', urusanPemerintah: 'Kebijakan Publik', kelompokId: 'kel-2', diklatTeknis: ['Analisis Kebijakan Publik (Policy Brief)', 'RIA (Regulatory Impact Analysis)'], diklatManajerial: [], diklatFungsional: ['Fungsional Analis Kebijakan Pertama'], pangkat: 'Penata Muda', pendidikan: 'S1/S2', bidangIlmu: 'Ilmu Pemerintahan/Hukum/Publik' },
	{ jabatanId: 'j-24', ikhtisar: 'Melakukan penyusunan dokumen perencanaan pembangunan nasional/daerah tingkat lanjut.', urusanPemerintah: 'Perencanaan', kelompokId: 'kel-3', diklatTeknis: ['Penyusunan RPJMD/Renstra', 'Evaluasi Kinerja Pembangunan'], diklatManajerial: ['Diklatpim IV'], diklatFungsional: ['Fungsional Perencana Ahli Muda'], pangkat: 'Penata Tingkat I', pendidikan: 'S1/S2', bidangIlmu: 'Ekonomi Pembangunan/Planologi' },
	{ jabatanId: 'j-25', ikhtisar: 'Melakukan pengawasan internal terhadap efisiensi dan kepatuhan akuntabilitas anggaran.', urusanPemerintah: 'Pengawasan Internal', kelompokId: 'kel-3', diklatTeknis: ['Audit Kinerja Pemerintah', 'Audit Investigative & Fraud'], diklatManajerial: ['Diklatpim IV'], diklatFungsional: ['Sertifikasi Jabatan Fungsional Auditor'], pangkat: 'Penata', pendidikan: 'S1/S2', bidangIlmu: 'Akuntansi/Hukum/Ekonomi' },
	{ jabatanId: 'j-26', ikhtisar: 'Melakukan analisis kebutuhan, pengadaan, dan pengembangan SDM aparatur.', urusanPemerintah: 'Kepegawaian', kelompokId: 'kel-2', diklatTeknis: ['Penyusunan Anjab & ABK', 'Sistem Merit SDM ASN'], diklatManajerial: [], diklatFungsional: ['Fungsional Analis SDM Aparatur Pertama'], pangkat: 'Penata Muda', pendidikan: 'S1/D4', bidangIlmu: 'Manajemen SDM/Administrasi' },
	{ jabatanId: 'j-27', ikhtisar: 'Melakukan penilaian kompetensi dan pemetaan potensi pegawai negeri sipil.', urusanPemerintah: 'Kepegawaian', kelompokId: 'kel-3', diklatTeknis: ['Metode Assessment Center BEI', 'Psikodiagnostik ASN'], diklatManajerial: [], diklatFungsional: ['Fungsional Assessor SDM Aparatur'], pangkat: 'Penata', pendidikan: 'S1/S2', bidangIlmu: 'Psikologi' },
	{ jabatanId: 'j-28', ikhtisar: 'Melakukan pelayanan informasi umum, manajemen reputasi, dan kehumasan pemerintah.', urusanPemerintah: 'Komunikasi & Informatika', kelompokId: 'kel-2', diklatTeknis: ['Manajemen Komunikasi Krisis', 'Jurnalistik Digital'], diklatManajerial: [], diklatFungsional: ['Fungsional Pranata Humas Ahli Pertama'], pangkat: 'Penata Muda', pendidikan: 'S1/D4', bidangIlmu: 'Ilmu Komunikasi/Humas' },
	{ jabatanId: 'j-29', ikhtisar: 'Melakukan pembinaan dan pengawasan penyelenggaraan urusan pemerintahan daerah.', urusanPemerintah: 'Pengawasan Daerah', kelompokId: 'kel-4', diklatTeknis: ['Pengawasan Pemerintahan Daerah (P2UPD)', 'Evaluasi Kebijakan Daerah'], diklatManajerial: ['Diklatpim III'], diklatFungsional: ['Fungsional P2UPD Ahli Madya'], pangkat: 'Pembina', pendidikan: 'S1/S2', bidangIlmu: 'Hukum/Pemerintahan' },
	{ jabatanId: 'j-30', ikhtisar: 'Melaksanakan kegiatan penerjemahan lisan dan tulisan naskah resmi kepresidenan/pemerintah.', urusanPemerintah: 'Hubungan Luar Negeri', kelompokId: 'kel-2', diklatTeknis: ['Penerjemahan Naskah Hukum/Diplomatik', 'Consecutive Interpreting'], diklatManajerial: [], diklatFungsional: ['Fungsional Penerjemah Ahli Pertama'], pangkat: 'Penata Muda', pendidikan: 'S1/D4', bidangIlmu: 'Sastra Inggris/Bahasa Asing' },
	{ jabatanId: 'j-31', ikhtisar: 'Melakukan perancangan metodologi sampling dan analisis data statistik komprehensif.', urusanPemerintah: 'Statistik', kelompokId: 'kel-3', diklatTeknis: ['Metodologi Survei Kompleks', 'Data Analytics R & Python'], diklatManajerial: [], diklatFungsional: ['Fungsional Statistisi Ahli Muda'], pangkat: 'Penata', pendidikan: 'S1/S2', bidangIlmu: 'Statistik/Matematika' },
	{ jabatanId: 'j-32', ikhtisar: 'Melaksanakan analisis kebutuhan diklat, mengajar, dan mengevaluasi pelatihan ASN.', urusanPemerintah: 'Pelatihan ASN', kelompokId: 'kel-4', diklatTeknis: ['Training of Trainers (TOT) Widyaiswara', 'Desain Pembelajaran Digital'], diklatManajerial: ['Diklatpim II'], diklatFungsional: ['Fungsional Widyaiswara Ahli Madya'], pangkat: 'Pembina', pendidikan: 'S2/S3', bidangIlmu: 'Pendidikan/Manajemen/Publik' },
	{ jabatanId: 'j-33', ikhtisar: 'Melakukan pengelolaan perpustakaan, pengolahan bahan pustaka, dan layanan literasi.', urusanPemerintah: 'Perpustakaan', kelompokId: 'kel-3', diklatTeknis: ['Katalogisasi & Klasifikasi DDC', 'Perpustakaan Digital INLISLite'], diklatManajerial: [], diklatFungsional: ['Fungsional Pustakawan Ahli Muda'], pangkat: 'Penata', pendidikan: 'S1/D4', bidangIlmu: 'Ilmu Perpustakaan' },
	{ jabatanId: 'j-34', ikhtisar: 'Melakukan penyusunan naskah akademik dan legal drafting rancangan undang-undang/peraturan.', urusanPemerintah: 'Hukum', kelompokId: 'kel-3', diklatTeknis: ['Teknik Perancangan Perundang-Undangan', 'Harmonisasi Hukum'], diklatManajerial: [], diklatFungsional: ['Fungsional Perancang UU Ahli Muda'], pangkat: 'Penata Tingkat I', pendidikan: 'S1/S2', bidangIlmu: 'Ilmu Hukum' },
	{ jabatanId: 'j-35', ikhtisar: 'Melakukan pelaksanaan pemilihan penyedia barang/jasa dan tata kelola kontrak pengadaan.', urusanPemerintah: 'Pengadaan', kelompokId: 'kel-2', diklatTeknis: ['Sertifikasi Tingkat Ahli PBJ', 'Manajemen Kontrak Kontruksi'], diklatManajerial: [], diklatFungsional: ['Fungsional PBJ Ahli Pertama'], pangkat: 'Penata Muda', pendidikan: 'S1/D4', bidangIlmu: 'Teknik/Ekonomi/Hukum' },
	{ jabatanId: 'j-36', ikhtisar: 'Melakukan analisis kebijakan kesehatan dan tata kelola fasilitas pelayanan kesehatan.', urusanPemerintah: 'Kesehatan', kelompokId: 'kel-3', diklatTeknis: ['Manajemen Rumah Sakit', 'Akreditasi Fasilitas Kesehatan'], diklatManajerial: [], diklatFungsional: ['Fungsional Administrator Kesehatan'], pangkat: 'Penata', pendidikan: 'S1/S2', bidangIlmu: 'Kesehatan Masyarakat' },
	{ jabatanId: 'j-37', ikhtisar: 'Melakukan surveilans epidemiologi, Penyelidikan Epidemiologi (PE), dan cegah tangkal penyakit.', urusanPemerintah: 'Kesehatan', kelompokId: 'kel-2', diklatTeknis: ['Surveilans Epidemiologi Lanjut', 'Manajemen KLB & Wabah'], diklatManajerial: [], diklatFungsional: ['Fungsional Epidemiolog Ahli Pertama'], pangkat: 'Penata Muda', pendidikan: 'S1/D4', bidangIlmu: 'Kesehatan Masyarakat (Epidemiologi)' },
	{ jabatanId: 'j-38', ikhtisar: 'Melakukan pelayanan medis spesialis/umum dan pengabdian masyarakat kesehatan.', urusanPemerintah: 'Kesehatan', kelompokId: 'kel-4', diklatTeknis: ['Pelayanan Medis Spesialis', 'Penanganan Kegawatdaruratan Medis'], diklatManajerial: [], diklatFungsional: ['Sertifikasi Dokter Spesialis/Umum'], pangkat: 'Pembina', pendidikan: 'S2/Spesialis', bidangIlmu: 'Kedokteran' },
	{ jabatanId: 'j-39', ikhtisar: 'Melakukan kegiatan proses belajar mengajar, bimbingan, dan evaluasi peserta didik.', urusanPemerintah: 'Pendidikan', kelompokId: 'kel-4', diklatTeknis: ['Kurikulum Merdeka Lanjut', 'Pengembangan Bahan Ajar Digital'], diklatManajerial: [], diklatFungsional: ['Sertifikasi Pendidik / Guru'], pangkat: 'Pembina', pendidikan: 'S1/S2', bidangIlmu: 'Pendidikan/Sains/Sastra' },
	{ jabatanId: 'j-40', ikhtisar: 'Melakukan pelatihan vokasi, penyusunan modul keahlian, dan uji kompetensi peserta latih.', urusanPemerintah: 'Ketenagakerjaan', kelompokId: 'kel-2', diklatTeknis: ['Metodologi Pelatihan Vokasi', 'Asesmen Sertifikasi BNSP'], diklatManajerial: [], diklatFungsional: ['Fungsional Instruktur Ahli Pertama'], pangkat: 'Penata Muda', pendidikan: 'S1/D4', bidangIlmu: 'Teknik/Vokasi/Pendidikan' },

	// Manajerial j-41 .. j-50
	{ jabatanId: 'j-41', ikhtisar: 'Memimpin dan mengoordinasikan kegiatan ketatausahaan, rumah tangga, dan kehumasan.', urusanPemerintah: 'Tata Usaha', kelompokId: 'kel-3', diklatTeknis: ['Manajemen Perkantoran Modern', 'Tata Kelola Administrasi'], diklatManajerial: ['Diklatpim IV / Administrator'], diklatFungsional: [], pangkat: 'Penata Tingkat I', pendidikan: 'S1/S2', bidangIlmu: 'Manajemen/Administrasi' },
	{ jabatanId: 'j-42', ikhtisar: 'Memimpin perencanaan anggaran, pengelolaan belanja pegawai, dan administrasi kepegawaian unit.', urusanPemerintah: 'Keuangan & Kepegawaian', kelompokId: 'kel-3', diklatTeknis: ['Penyusunan RKA-KL', 'Manajemen Penggajian & Remunerasi'], diklatManajerial: ['Diklatpim IV'], diklatFungsional: [], pangkat: 'Penata Tingkat I', pendidikan: 'S1/S2', bidangIlmu: 'Akuntansi/Manajemen' },
	{ jabatanId: 'j-43', ikhtisar: 'Memimpin perumusan dan pelaksanaan program pengembangan kompetensi dan karir ASN.', urusanPemerintah: 'Kepegawaian', kelompokId: 'kel-4', diklatTeknis: ['Manajemen Pelatihan & Bangkom ASN', 'Sistem Manajemen Talenta'], diklatManajerial: ['Diklatpim III / Kepemimpinan Administrator'], diklatFungsional: [], pangkat: 'Pembina', pendidikan: 'S1/S2', bidangIlmu: 'Manajemen SDM/Publik' },
	{ jabatanId: 'j-44', ikhtisar: 'Memimpin evaluasi dan pengelolaan sistem penilaian kinerja pegawai dan penghargaan.', urusanPemerintah: 'Kepegawaian', kelompokId: 'kel-4', diklatTeknis: ['Sistem Penilaian Kinerja Permenpan', 'Pengelolaan SKP & Perilaku Kerja'], diklatManajerial: ['Diklatpim III'], diklatFungsional: [], pangkat: 'Pembina', pendidikan: 'S1/S2', bidangIlmu: 'Manajemen/Psikologi/Hukum' },
	{ jabatanId: 'j-45', ikhtisar: 'Memimpin pengelolahan pusat data, infrastruktur Jaringan, dan aplikasi e-Government.', urusanPemerintah: 'Komunikasi & Informatika', kelompokId: 'kel-4', diklatTeknis: ['Manajemen SPBE (Sistem Pemerintahan Berbasis Elektronik)', 'Governance IT COBIT'], diklatManajerial: ['Diklatpim III'], diklatFungsional: [], pangkat: 'Pembina', pendidikan: 'S1/S2', bidangIlmu: 'Teknik Informatika/Sistem Informasi' },
	{ jabatanId: 'j-46', ikhtisar: 'Memimpin penyusunan analisis organisasi, tata laksana, dan pendampingan hukum instansi.', urusanPemerintah: 'Hukum & Organisasi', kelompokId: 'kel-4', diklatTeknis: ['Penyusunan Struktur Organisasi SOTK', 'Evaluasi Kelembagaan Instansi'], diklatManajerial: ['Diklatpim III'], diklatFungsional: [], pangkat: 'Pembina', pendidikan: 'S1/S2', bidangIlmu: 'Hukum/Pemerintahan' },
	{ jabatanId: 'j-47', ikhtisar: 'Memimpin perumusan kebijakan teknis dan pelaksanaan dinas di bidang kebudayaan daerah.', urusanPemerintah: 'Kebudayaan', kelompokId: 'kel-4', diklatTeknis: ['Pelestarian Cagar Budaya & Nilai Tradisi', 'Manajemen Seni Budaya'], diklatManajerial: ['Diklatpim II / Kepemimpinan Nasional'], diklatFungsional: [], pangkat: 'Pembina Tingkat I', pendidikan: 'S1/S2', bidangIlmu: 'Seni & Budaya/Sosial/Publik' },
	{ jabatanId: 'j-48', ikhtisar: 'Memimpin pengawasan internal, penegakan integritas, dan pengawalan bebas korupsi (WBK).', urusanPemerintah: 'Pengawasan', kelompokId: 'kel-4', diklatTeknis: ['Audit Investigasi Lanjut', 'Sistem Pengendalian Intern Pemerintah (SPIP)'], diklatManajerial: ['Diklatpim II'], diklatFungsional: [], pangkat: 'Pembina Tingkat I', pendidikan: 'S1/S2', bidangIlmu: 'Akuntansi/Hukum' },
	{ jabatanId: 'j-49', ikhtisar: 'Memimpin pengelolaan sembilan kotak talenta ASN dan suksesi jabatan pimpinan.', urusanPemerintah: 'Kepegawaian', kelompokId: 'kel-3', diklatTeknis: ['Manajemen Kotak Talenta (9-Box Grid)', 'Rencana Suksesi ASN'], diklatManajerial: ['Diklatpim IV / Administrator'], diklatFungsional: [], pangkat: 'Penata Tingkat I', pendidikan: 'S1/S2', bidangIlmu: 'Manajemen SDM/Psikologi' },
	{ jabatanId: 'j-50', ikhtisar: 'Memimpin perancangan, koordinasi, dan pengawasan kualitas pelayanan publik kecamatan/daerah.', urusanPemerintah: 'Pelayanan Publik', kelompokId: 'kel-3', diklatTeknis: ['Standar Pelayanan Publik & Indeks Kepuasan', 'Manajemen Pengaduan LAPOR!'], diklatManajerial: ['Diklatpim IV'], diklatFungsional: [], pangkat: 'Penata Tingkat I', pendidikan: 'S1/S2', bidangIlmu: 'Administrasi Publik/Pemerintahan' }
];

export function createStandarSeedList(kelompokList: KelompokJabatan[], bidangList: Kompetensi[]): Standar[] {
	const diklatKepentingan: TingkatKepentingan = 'Penting';
	const mutlak: TingkatKepentingan = 'Mutlak';

	function levelUntuk(index: number): LevelBidang {
		const levels: LevelBidang[] = ['BAIK SEKALI', 'BAIK', 'BAIK', 'CUKUP', 'CUKUP', 'CUKUP', 'KURANG', 'KURANG'];
		return levels[index % levels.length];
	}

	return META_LIST.map((meta, i) => {
		const standarId = `s-${i + 1}`;
		const kelompok = kelompokList.find((k) => k.id === meta.kelompokId) ?? kelompokList[0];

		const overrides: StandarKompetensiOverride[] = kelompok.defaultKompetensi.map((kk) => ({
			id: `so-${standarId}-${kk.kompetensiId}`,
			standarId,
			kompetensiId: kk.kompetensiId,
			kategori: kk.kategori,
			nilaiStandard: kk.nilaiStandard
		}));

		return {
			id: standarId,
			jabatanId: meta.jabatanId,
			versi: 1,
			aktif: true,
			ikhtisar: meta.ikhtisar,
			urusanPemerintah: meta.urusanPemerintah,
			createdAt: '2026-08-01T00:00:00.000Z',
			bidangs: bidangList.map((b, idx) => ({
				id: `sb-${i + 1}-${b.id}`,
				standarId,
				kompetensiId: b.id,
				levelWajib: levelUntuk((i + idx) % 8)
			})),
			diklats: [
				{
					id: `sd-${i + 1}-teknis`,
					standarId,
					jenis: 'teknis',
					modeKonten: 'daftar',
					daftar: meta.diklatTeknis,
					deskripsi: null,
					kepentingan: diklatKepentingan
				},
				{
					id: `sd-${i + 1}-manajerial`,
					standarId,
					jenis: 'manajerial',
					modeKonten: 'daftar',
					daftar: meta.diklatManajerial,
					deskripsi: null,
					kepentingan: diklatKepentingan
				},
				{
					id: `sd-${i + 1}-fungsional`,
					standarId,
					jenis: 'fungsional',
					modeKonten: 'daftar',
					daftar: meta.diklatFungsional,
					deskripsi: null,
					kepentingan: mutlak
				}
			],
			syarats: [
				{ id: `ss-${i + 1}-pengalaman`, standarId, item: 'pengalaman', nilai: 'Pengalaman Kepegawaian Minimal 2 Tahun', kepentingan: diklatKepentingan },
				{ id: `ss-${i + 1}-pangkat`, standarId, item: 'pangkat', nilai: meta.pangkat, kepentingan: diklatKepentingan },
				{ id: `ss-${i + 1}-pendidikan`, standarId, item: 'jenjangPendidikan', nilai: meta.pendidikan, kepentingan: diklatKepentingan },
				{ id: `ss-${i + 1}-bidangIlmu`, standarId, item: 'bidangIlmu', nilai: meta.bidangIlmu, kepentingan: diklatKepentingan },
				{ id: `ss-${i + 1}-predikat`, standarId, item: 'predikatSKP', nilai: 'Baik', kepentingan: diklatKepentingan }
			],
			overrides
		};
	});
}
