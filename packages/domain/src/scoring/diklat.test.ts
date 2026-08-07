import { describe, expect, test } from 'bun:test';
import { diklatNilai } from './diklat';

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
});
