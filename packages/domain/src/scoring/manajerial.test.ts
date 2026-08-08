import { describe, expect, test } from 'bun:test';
import { compareManajerial, manajerialNilai, manajerialKeterangan, manajerialRekomendasi, manajerialSubResult } from './manajerial';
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

	test('manajerialKeterangan and manajerialRekomendasi return correct text', () => {
		expect(manajerialKeterangan(8, 8)).toBe('Tidak Sesuai');
		expect(manajerialKeterangan(12, 8)).toBe('Kurang Sesuai');
		expect(manajerialKeterangan(20, 8)).toBe('Cukup Sesuai');
		expect(manajerialKeterangan(28, 8)).toBe('Sangat Sesuai');

		expect(manajerialRekomendasi('Sangat Sesuai')).toContain('sangat baik');
		expect(manajerialRekomendasi('Cukup Sesuai')).toContain('signifikan');
	});

	test('manajerialSubResult calculates total score and default/override result', () => {
		const result = manajerialSubResult([4, 3, 4, 3, 3, 3, 3, 3]);
		expect(result.totalSkor).toBe(26);
		expect(result.keterangan).toBe('Sangat Sesuai');
		expect(result.rekomendasi).toContain('sangat baik');

		const overrideResult = manajerialSubResult([4, 3, 4, 3, 3, 3, 3, 3], 'Cukup Sesuai', 'Custom Rec');
		expect(overrideResult.keterangan).toBe('Cukup Sesuai');
		expect(overrideResult.rekomendasi).toBe('Custom Rec');
	});
});

