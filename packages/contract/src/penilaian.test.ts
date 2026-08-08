import { describe, expect, test } from 'bun:test';
import { assessmentContextSchema, savePenilaianSchema, skalaSyaratSchema, labelKompetensiSchema, hasilDimensiSchema } from './penilaian';

function snapshot() {
	return {
		id: 'st1',
		jabatanId: 'j1',
		versi: 2,
		aktif: true,
		ikhtisar: 'Melakukan kegiatan pengumpulan dan analisis data.',
		urusanPemerintah: 'Tata Usaha',
		createdAt: '2026-08-07T00:00:00.000Z',
		bidangs: [
			{ id: 'sb1', standarId: 'st1', kompetensiId: 'k1', levelWajib: 'BAIK' },
			{ id: 'sb2', standarId: 'st1', kompetensiId: 'k2', levelWajib: 'CUKUP' }
		],
		diklats: [
			{ id: 'sd1', standarId: 'st1', jenis: 'teknis', modeKonten: 'daftar', daftar: ['Pelayanan Prima'], deskripsi: null, kepentingan: 'Penting' },
			{ id: 'sd2', standarId: 'st1', jenis: 'manajerial', modeKonten: 'daftar', daftar: ['Diklatpim IV'], deskripsi: null, kepentingan: 'Penting' },
			{ id: 'sd3', standarId: 'st1', jenis: 'fungsional', modeKonten: 'daftar', daftar: [], deskripsi: null, kepentingan: 'Mutlak' }
		],
		syarats: [
			{ id: 'ss1', standarId: 'st1', item: 'pengalaman', nilai: 'Pengalaman Kepegawaian', kepentingan: 'Penting' },
			{ id: 'ss2', standarId: 'st1', item: 'pangkat', nilai: 'Penata Muda', kepentingan: 'Penting' },
			{ id: 'ss3', standarId: 'st1', item: 'jenjangPendidikan', nilai: 'S1/D4', kepentingan: 'Penting' },
			{ id: 'ss4', standarId: 'st1', item: 'bidangIlmu', nilai: 'Manajemen/Ekonomi/Administrasi', kepentingan: 'Penting' },
			{ id: 'ss5', standarId: 'st1', item: 'predikatSKP', nilai: 'Baik', kepentingan: 'Penting' }
		],
		overrides: [{ id: 'so1', standarId: 'st1', kompetensiId: 'm1', kategori: 'manajerial', nilaiStandard: 4 }]
	};
}

function assessmentContext() {
	return {
		penugasanId: 'p1',
		inputLocked: false,
		asn: { id: 'a1', nip: '198001012006041001', nama: 'Budi Santoso', jabatanId: 'j1', jabatanNama: 'Analis Layanan Umum' },
		asnSnapshot: {
			pangkat: 'Penata Muda',
			golonganRuang: 'IIIa',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Manajemen',
			pengalamanJabatan: '5 tahun',
			kategoriNilaiSKP: 'Sangat Baik',
			predikatKinerja: 'Diatas Ekspektasi',
			diklatTeknis: ['Pelayanan Prima'],
			diklatManajerial: ['Diklatpim IV'],
			diklatFungsional: []
		},
		snapshot: snapshot(),
		nilai: {
			kompetensi: [
				{ penugasanId: 'p1', kompetensiId: 'k-bidang-1', kategori: 'bidang', skor: 'BAIK', label: 'Sesuai Standar', nilaiKonversi: 2.5, alasan: null, deskripsi: 'Memahami regulasi secara memadai sesuai tuntutan jabatan.' },
				{ penugasanId: 'p1', kompetensiId: 'k-bidang-2', kategori: 'bidang', skor: 'KURANG', label: 'Dibawah Standar -1', nilaiKonversi: 2, alasan: null, deskripsi: 'Tidak mampu atau minim kemampuan dalam menggunakan TIK untuk pekerjaan.' },
				{ penugasanId: 'p1', kompetensiId: 'm1', kategori: 'manajerial', skor: 5, label: 'Diatas Standar', nilaiKonversi: 4, alasan: null }
			],
			diklat: [
				{ penugasanId: 'p1', jenis: 'teknis', skalaNilai: 'Relevan', nilaiKonversi: 3, catatan: null },
				{ penugasanId: 'p1', jenis: 'manajerial', skalaNilai: 'Sesuai', nilaiKonversi: 4, catatan: null },
				{ penugasanId: 'p1', jenis: 'fungsional', skalaNilai: 'empty', nilaiKonversi: 0, catatan: null }
			],
			syarat: [
				{ penugasanId: 'p1', item: 'pengalaman', skalaNilai: 'Sesuai', nilaiKonversi: 25, catatan: null, deskripsi: 'Pengalaman mendukung langsung tugas jabatan secara spesifik.' },
				{ penugasanId: 'p1', item: 'pangkat', skalaNilai: 'Sesuai', nilaiKonversi: 20, catatan: null, deskripsi: 'Pangkat memenuhi syarat untuk jabatan yang diemban.' },
				{ penugasanId: 'p1', item: 'jenjangPendidikan', skalaNilai: 'Lebih Tinggi', nilaiKonversi: 20, catatan: null, deskripsi: 'Pendidikan di atas standar minimal, memberikan nilai tambah kompetitif.' },
				{ penugasanId: 'p1', item: 'bidangIlmu', skalaNilai: 'Sesuai', nilaiKonversi: 25, catatan: null, deskripsi: 'Bidang ilmu sangat mendukung tugas dan tanggung jawab jabatan.' },
				{ penugasanId: 'p1', item: 'predikatSKP', skalaNilai: 'Diatas Standar', nilaiKonversi: 30, catatan: null, deskripsi: 'Pegawai dengan kategori ini memiliki nilai SKP ≥ 90, yang mencerminkan kinerja sangat memuaskan. Mereka menunjukkan dedikasi tinggi, produktivitas optimal, dan konsistensi dalam pencapaian target. Hasil kerja mereka menjadi teladan bagi rekan kerja dan mendukung pencapaian tujuan organisasi secara signifikan.' }
			]
		}
	};
}

describe('penilaian schemas', () => {
	test('assessment context parses the 004a seed-style fixture (round-trip)', () => {
		const result = assessmentContextSchema.safeParse(assessmentContext());
		expect(result.success).toBe(true);
		if (result.success) {
			expect(result.data.snapshot.diklats).toHaveLength(3);
			expect(result.data.nilai.syarat).toHaveLength(5);
			expect(result.data.inputLocked).toBe(false);
		}
	});

	test('assessment context rejects invalid label and skala', () => {
		const bad = assessmentContext();
		bad.nilai.kompetensi[0].label = 'Bagus Sekali';
		expect(assessmentContextSchema.safeParse(bad).success).toBe(false);

		const badSkala = assessmentContext();
		badSkala.nilai.diklat[0].skalaNilai = 'Oke';
		expect(assessmentContextSchema.safeParse(badSkala).success).toBe(false);
	});

	test('save payload accepts full draft and rejects missing fields', () => {
		const save = {
			kompetensi: [
				{ kompetensiId: 'k1', kategori: 'bidang', skor: 'BAIK', label: 'Sesuai Standar' },
				{ kompetensiId: 'm1', kategori: 'manajerial', skor: 5, label: 'Diatas Standar' }
			],
			diklat: [{ jenis: 'teknis', skalaNilai: 'Relevan', catatan: null }],
			syarat: [{ item: 'pangkat', skalaNilai: 'Sesuai', catatan: null }]
		};
		expect(savePenilaianSchema.safeParse(save).success).toBe(true);

		const missing = { ...save, kompetensi: [{ kategori: 'bidang', skor: 'BAIK', label: 'Sesuai Standar' }] };
		expect(savePenilaianSchema.safeParse(missing).success).toBe(false);
	});

	test('label and syarat skala unions accept valid values', () => {
		expect(labelKompetensiSchema.safeParse('something wrong').success).toBe(true);
		expect(labelKompetensiSchema.safeParse('Dibawah Standar -2').success).toBe(true);
		expect(labelKompetensiSchema.safeParse('Tidak Sesuai').success).toBe(false);

		expect(skalaSyaratSchema.safeParse('something wrong').success).toBe(true);
		expect(skalaSyaratSchema.safeParse('Lebih Rendah').success).toBe(true);
		expect(skalaSyaratSchema.safeParse('empty').success).toBe(false);
	});

	test('hasilDimensiSchema parses valid sub result payload', () => {
		const validHasil = {
			totalSkor: 18.5,
			keterangan: 'Kompetensi bidang memenuhi standar',
			rekomendasi: 'Diberikan pelatihan teknis lanjutan',
			jalurPengembangan: {
				pendidikan: 'Tugas Belajar',
				klasikal: ['Pelatihan teknis', 'Seminar/konferensi/sarasehan'],
				nonKlasikal: ['Coaching', 'Mentoring']
			}
		};
		expect(hasilDimensiSchema.safeParse(validHasil).success).toBe(true);

		const invalidKlasikal = {
			...validHasil,
			jalurPengembangan: {
				...validHasil.jalurPengembangan,
				klasikal: ['Pelatihan Tidak Ada']
			}
		};
		expect(hasilDimensiSchema.safeParse(invalidKlasikal).success).toBe(false);
	});

	test('penilaianPotensiSchema validates 13 items within 0-100 range', () => {
		const { penilaianPotensiSchema, savePotensiSchema } = require('./penilaian');
		const validItems = {
			KB: 80,
			KK: 75,
			MM: 90,
			PK: 85,
			POL: 70,
			TEG: 65,
			PD: 88,
			KD: 92,
			TAAT: 100,
			SE: 60,
			DTS: 78,
			MB: 84,
			ID: 80
		};
		expect(savePotensiSchema.safeParse({ items: validItems }).success).toBe(true);
		expect(penilaianPotensiSchema.safeParse({ penugasanId: 'p1', items: validItems, skor: 80.5 }).success).toBe(true);

		const invalidItems = { ...validItems, KB: 105 };
		expect(savePotensiSchema.safeParse({ items: invalidItems }).success).toBe(false);
	});
});
