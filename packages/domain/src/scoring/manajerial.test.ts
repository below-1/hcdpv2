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

function score(rows: Row[]): number {
	return rows.reduce((sum, row) => {
		const auto = row.asn === null ? 'something wrong' : compareManajerial(row.asn, row.std);
		return sum + manajerialNilai(row.override ?? auto);
	}, 0);
}

describe('manajerial', () => {
	test('compareManajerial maps score vs standard to the correct label', () => {
		expect(compareManajerial(5, 4)).toBe('Diatas Standar');
		expect(compareManajerial(4, 4)).toBe('Sesuai Standar');
		expect(compareManajerial(3, 4)).toBe('Dibawah Standar');
		expect(compareManajerial(4.5, 4.5)).toBe('Sesuai Standar');
		expect(compareManajerial(4.5, 4)).toBe('Diatas Standar');
	});

	test('manajerialNilai converts labels correctly', () => {
		expect(manajerialNilai('Diatas Standar')).toBe(4);
		expect(manajerialNilai('Sesuai Standar')).toBe(3);
		expect(manajerialNilai('Dibawah Standar')).toBe(1);
		expect(manajerialNilai('something wrong')).toBe(0);
	});

	test('worked example sums to 20', () => {
		expect(score(example)).toBe(20);
	});
});
