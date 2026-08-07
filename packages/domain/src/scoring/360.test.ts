import { describe, expect, test } from 'bun:test';
import { compareManajerial, manajerialNilai } from './manajerial';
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
});
