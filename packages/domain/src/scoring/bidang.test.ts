import { describe, expect, test } from 'bun:test';
import { bidangNilai, compareBidang } from './bidang';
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
});
