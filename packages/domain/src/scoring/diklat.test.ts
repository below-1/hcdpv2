import { describe, expect, test } from 'bun:test';
import { diklatDeskripsi, diklatNilai } from './diklat';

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
});

