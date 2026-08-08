import { describe, expect, test } from 'bun:test';
import { diklatDeskripsi, diklatKeterangan, diklatNilai, diklatRekomendasi, diklatSubResult } from './diklat';

describe('diklat', () => {
	test('converts each skalaNilai correctly', () => {
		expect(diklatNilai('Sesuai')).toBe(4);
		expect(diklatNilai('Relevan')).toBe(3);
		expect(diklatNilai('Tidak Sesuai')).toBe(1);
		expect(diklatNilai('something wrong')).toBe(1);
		expect(diklatNilai('empty')).toBe(0);
	});

	test('Example A sums to 7', () => {
		const total = diklatNilai('Relevan') + diklatNilai('Sesuai') + diklatNilai('empty');
		expect(total).toBe(7);
	});

	test('Example B sums to 6', () => {
		const total = diklatNilai('something wrong') + diklatNilai('Sesuai') + diklatNilai('Tidak Sesuai');
		expect(total).toBe(6);
	});

	test('returns correct deskripsi for each jenis and skalaNilai', () => {
		expect(diklatDeskripsi('teknis', 'Sesuai')).toContain('sepenuhnya mendukung keterampilan praktis');
		expect(diklatDeskripsi('teknis', 'Relevan')).toContain('memberikan pengetahuan atau keterampilan yang berguna');
		expect(diklatDeskripsi('teknis', 'Tidak Sesuai')).toContain('tidak memiliki keterkaitan langsung');
		expect(diklatDeskripsi('teknis', null)).toBeNull();
		expect(diklatDeskripsi('teknis', 'empty')).toBeNull();

		expect(diklatDeskripsi('manajerial', 'Sesuai')).toContain('sangat relevan dan mendukung pengembangan keterampilan manajerial');
		expect(diklatDeskripsi('fungsional', 'Sesuai')).toContain('sangat sesuai dan mendukung tugas spesifik');
	});

	test('diklatKeterangan follows total score thresholds', () => {
		expect(diklatKeterangan(null)).toBeNull();
		expect(diklatKeterangan(0)).toBe('Kurang');
		expect(diklatKeterangan(3)).toBe('Kurang');
		expect(diklatKeterangan(4)).toBe('Baik');
		expect(diklatKeterangan(6)).toBe('Baik');
		expect(diklatKeterangan(7)).toBe('Sangat Baik');
		expect(diklatKeterangan(12)).toBe('Sangat Baik');
	});

	test('diklatRekomendasi returns text per keterangan', () => {
		expect(diklatRekomendasi('Sangat Baik')).toBe('Pegawai menunjukkan kompetensi unggul dari semua diklat.');
		expect(diklatRekomendasi('Baik')).toBe('Pegawai cukup kompeten, ada beberapa kekurangan kecil.');
		expect(diklatRekomendasi('Kurang')).toBe('Pegawai tidak memenuhi kebutuhan kompetensi.');
		expect(diklatRekomendasi(null)).toBeNull();
	});

	test('diklatSubResult calculates total score and default/override result', () => {
		const result = diklatSubResult([3, 4, 0]);
		expect(result.totalSkor).toBe(7);
		expect(result.keterangan).toBe('Sangat Baik');
		expect(result.rekomendasi).toContain('kompetensi unggul');

		const baik = diklatSubResult([1, 4, 1]);
		expect(baik.totalSkor).toBe(6);
		expect(baik.keterangan).toBe('Baik');
		expect(baik.rekomendasi).toContain('kekurangan kecil');

		const overrideResult = diklatSubResult([3, 4, 0], 'Baik', 'Custom Rec');
		expect(overrideResult.keterangan).toBe('Baik');
		expect(overrideResult.rekomendasi).toBe('Custom Rec');
	});
});

