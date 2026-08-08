import { describe, expect, test } from 'bun:test';
import { bidangDeskripsi, bidangKeterangan, bidangNilai, bidangRekomendasi, bidangSubResult, compareBidang } from './bidang';
import type { LabelBidang, LevelBidang } from '../enums';

interface Row {
	asn: LevelBidang | null;
	wajib: LevelBidang;
	override?: LabelBidang;
}

const example: Row[] = [
	{ asn: 'BAIK SEKALI', wajib: 'BAIK' },
	{ asn: 'BAIK', wajib: 'BAIK' },
	{ asn: 'KURANG', wajib: 'CUKUP' },
	{ asn: 'CUKUP', wajib: 'BAIK' },
	{ asn: 'KURANG', wajib: 'BAIK' },
	{ asn: 'KURANG', wajib: 'BAIK SEKALI' },
	{ asn: 'BAIK', wajib: 'BAIK', override: 'Diatas Standar' },
	{ asn: null, wajib: 'BAIK' }
];

describe('bidang', () => {
	test('compareBidang maps every level pair to the correct label', () => {
		expect(compareBidang('BAIK SEKALI', 'BAIK')).toBe('Diatas Standar');
		expect(compareBidang('BAIK', 'BAIK')).toBe('Sesuai Standar');
		expect(compareBidang('KURANG', 'CUKUP')).toBe('Dibawah Standar -1');
		expect(compareBidang('CUKUP', 'BAIK')).toBe('Dibawah Standar -1');
		expect(compareBidang('KURANG', 'BAIK')).toBe('Dibawah Standar -2');
		expect(compareBidang('KURANG', 'BAIK SEKALI')).toBe('Dibawah Standar -3');
	});

	test('bidangNilai converts labels correctly', () => {
		expect(bidangNilai('Diatas Standar')).toBe(3);
		expect(bidangNilai('Sesuai Standar')).toBe(2.5);
		expect(bidangNilai('Dibawah Standar -1')).toBe(2);
		expect(bidangNilai('Dibawah Standar -2')).toBe(1.5);
		expect(bidangNilai('Dibawah Standar -3')).toBe(1);
		expect(bidangNilai('something wrong')).toBe(0);
	});

	test('worked example sums to 15', () => {
		const total = example.reduce((sum, row) => {
			const auto = row.asn === null ? 'something wrong' : compareBidang(row.asn, row.wajib);
			return sum + bidangNilai(row.override ?? auto);
		}, 0);
		expect(total).toBe(15);
	});

	test('bidangDeskripsi returns correct description for each kompetensiId and label', () => {
		expect(bidangDeskripsi('k-bidang-1', null)).toBeNull();
		expect(bidangDeskripsi('k-bidang-1', 'something wrong')).toBeNull();

		expect(bidangDeskripsi('k-bidang-1', 'Diatas Standar')).toBe('Memahami regulasi secara mendalam dan melebihi standar yang ditetapkan.');
		expect(bidangDeskripsi('k-bidang-1', 'Sesuai Standar')).toBe('Memahami regulasi secara memadai sesuai tuntutan jabatan.');
		expect(bidangDeskripsi('k-bidang-1', 'Dibawah Standar -1')).toBe('Tidak memahami atau minim penguasaan terhadap regulasi yang relevan.');
		expect(bidangDeskripsi('k-bidang-1', 'Dibawah Standar -2')).toBe('Tidak memahami atau minim penguasaan terhadap regulasi yang relevan.');

		expect(bidangDeskripsi('k-bidang-2', 'Dibawah Standar -1')).toBe('Tidak mampu atau minim kemampuan dalam menggunakan TIK untuk pekerjaan.');
		expect(bidangDeskripsi('k-bidang-8', 'Diatas Standar')).toBe('Sangat terampil dalam multitasking tanpa mengurangi kualitas pekerjaan.');

		// Accepts numeric string ID directly
		expect(bidangDeskripsi('3', 'Sesuai Standar')).toBe('Mampu membuat konsep surat sesuai ketentuan dengan tingkat kesalahan minimal.');

		// Returns null for unknown competency key
		expect(bidangDeskripsi('99', 'Sesuai Standar')).toBeNull();
	});

	test('bidangKeterangan and bidangRekomendasi return correct text per score range', () => {
		expect(bidangKeterangan(null)).toBeNull();
		expect(bidangKeterangan(12)).toBe('Kurang Unggul');
		expect(bidangKeterangan(13)).toBe('Kurang Unggul');
		expect(bidangKeterangan(14)).toBe('Cukup Unggul');
		expect(bidangKeterangan(20)).toBe('Cukup Unggul');
		expect(bidangKeterangan(21)).toBe('Unggul');
		expect(bidangKeterangan(27)).toBe('Unggul');
		expect(bidangKeterangan(28)).toBe('Sangat Unggul');

		expect(bidangRekomendasi('Sangat Unggul')).toContain('menunjukkan kompetensi yang sangat tinggi');
		expect(bidangRekomendasi('Unggul')).toContain('memenuhi sebagian besar kriteria');
		expect(bidangRekomendasi('Cukup Unggul')).toContain('memiliki kompetensi dasar');
		expect(bidangRekomendasi('Kurang Unggul')).toContain('belum memenuhi kriteria minimum');
	});

	test('bidangSubResult calculates total score and default/override result', () => {
		const levels: LevelBidang[] = ['BAIK SEKALI', 'BAIK SEKALI', 'BAIK SEKALI', 'BAIK SEKALI', 'BAIK SEKALI', 'BAIK SEKALI', 'BAIK SEKALI', 'BAIK SEKALI'];
		const res = bidangSubResult(levels);
		expect(res.totalSkor).toBe(32);
		expect(res.keterangan).toBe('Sangat Unggul');
		expect(res.rekomendasi).toContain('menunjukkan kompetensi yang sangat tinggi');

		const overrideRes = bidangSubResult(levels, 'Custom Ket', 'Custom Rekom');
		expect(overrideRes.keterangan).toBe('Custom Ket');
		expect(overrideRes.rekomendasi).toBe('Custom Rekom');
	});
});
