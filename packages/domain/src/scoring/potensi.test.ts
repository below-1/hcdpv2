import { describe, expect, test } from 'bun:test';
import { scorePotensi } from './potensi';
import type { PotensiItemKey } from '../enums';

describe('scorePotensi', () => {
	test('calculates average correctly when all 13 items are valid integers between 0 and 100', () => {
		const items: Record<PotensiItemKey, number> = {
			KB: 80,
			KK: 80,
			MM: 80,
			PK: 80,
			POL: 80,
			TEG: 80,
			PD: 80,
			KD: 80,
			TAAT: 80,
			SE: 80,
			DTS: 80,
			MB: 80,
			ID: 80
		};
		const result = scorePotensi(items);
		expect(result.isValid).toBe(true);
		expect(result.skor).toBe(80);
		expect(result.invalidKeys).toEqual([]);
	});

	test('returns isValid false when items are missing or out of range', () => {
		const items: Partial<Record<PotensiItemKey, number>> = {
			KB: 80,
			KK: -5, // out of range
			MM: 105, // out of range
			PK: 80.5 // non-integer
			// remaining keys missing
		};
		const result = scorePotensi(items);
		expect(result.isValid).toBe(false);
		expect(result.invalidKeys.length).toBe(12);
		expect(result.invalidKeys).toContain('KK');
		expect(result.invalidKeys).toContain('MM');
		expect(result.invalidKeys).toContain('PK');
		expect(result.invalidKeys).toContain('ID');
	});
});
