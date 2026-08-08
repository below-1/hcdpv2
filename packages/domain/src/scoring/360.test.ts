import { describe, expect, test } from 'bun:test';
import { compareManajerial, manajerialNilai } from './manajerial';
import { sub360Keterangan, sub360Rekomendasi, sub360SubResult } from './360';
import type { LabelManajerial } from '../enums';

interface Row {
	asn: number | null;
	std: number;
	override?: LabelManajerial;
}

const example: Row[] = [
	{ asn: 5, std: 4 },
	{ asn: 4, std: 4 },
	{ asn: 3, std: 4 },
	{ asn: null, std: 4 },
	{ asn: 5, std: 4 },
	{ asn: 4, std: 4, override: 'Diatas Standar' },
	{ asn: 3, std: 4 },
	{ asn: 4, std: 4 }
];

describe('360', () => {
	test('uses the same two-step pattern as manajerial (shared logic)', () => {
		expect(compareManajerial(5, 4)).toBe('Diatas Standar');
		expect(compareManajerial(4, 4)).toBe('Sesuai Standar');
		expect(compareManajerial(3, 4)).toBe('Dibawah Standar');
	});

	test('worked example sums to 20', () => {
		const total = example.reduce((sum, row) => {
			const auto = row.asn === null ? 'something wrong' : compareManajerial(row.asn, row.std);
			return sum + manajerialNilai(row.override ?? auto);
		}, 0);
		expect(total).toBe(20);
	});

	test('sub360Keterangan and sub360Rekomendasi return correct text per range', () => {
		expect(sub360Keterangan(8, 8)).toBe('Kurang');
		expect(sub360Keterangan(12, 8)).toBe('Cukup');
		expect(sub360Keterangan(20, 8)).toBe('Baik');
		expect(sub360Keterangan(28, 8)).toBe('Sangat Baik');

		expect(sub360Rekomendasi('Sangat Baik')).toContain('sangat unggul');
		expect(sub360Rekomendasi('Kurang')).toContain('perlu perbaikan besar');
	});

	test('sub360SubResult calculates total score and default/override result', () => {
		const result = sub360SubResult([4, 3, 4, 3, 3, 3, 3, 3]);
		expect(result.totalSkor).toBe(26);
		expect(result.keterangan).toBe('Sangat Baik');
		expect(result.rekomendasi).toContain('sangat unggul');

		const overrideResult = sub360SubResult([4, 3, 4, 3, 3, 3, 3, 3], 'Cukup', 'Custom 360 Rec');
		expect(overrideResult.keterangan).toBe('Cukup');
		expect(overrideResult.rekomendasi).toBe('Custom 360 Rec');
	});
});

