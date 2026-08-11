import { describe, expect, test } from 'bun:test';
import { parsePotensiHeader, parsePotensiValue } from './potensi-import';

const FULL_HEADER = ['NIP', 'KB', 'KK', 'MM', 'PK', 'POL', 'TEG', 'PD', 'KD', 'TAAT', 'SE', 'DTS', 'MB', 'ID'];

describe('core/potensi-import', () => {
	test('parsePotensiHeader: full header ok with all indices', () => {
		const check = parsePotensiHeader(FULL_HEADER);
		expect(check.ok).toBe(true);
		expect(check.nipIndex).toBe(0);
		expect(check.missingKeys).toEqual([]);
		expect(check.keyIndices['KB']).toBe(1);
		expect(check.keyIndices['ID']).toBe(FULL_HEADER.length - 1);
	});

	test('parsePotensiHeader: case/space insensitive', () => {
		const check = parsePotensiHeader(['nip', 'kb', 'kk']);
		expect(check.ok).toBe(false);
		expect(check.nipIndex).toBe(0);
		expect(check.missingKeys.length).toBeGreaterThan(0);
	});

	test('parsePotensiHeader: missing NIP reported', () => {
		const check = parsePotensiHeader(FULL_HEADER.slice(1));
		expect(check.ok).toBe(false);
		expect(check.nipIndex).toBe(-1);
	});

	test('parsePotensiHeader: missing key reported', () => {
		const check = parsePotensiHeader(FULL_HEADER.filter((h) => h !== 'KK'));
		expect(check.ok).toBe(false);
		expect(check.missingKeys).toEqual(['KK']);
	});

	test('parsePotensiValue: accepts int 0..100', () => {
		expect(parsePotensiValue('0')).toEqual({ ok: true, value: 0 });
		expect(parsePotensiValue('100')).toEqual({ ok: true, value: 100 });
		expect(parsePotensiValue('73')).toEqual({ ok: true, value: 73 });
	});

	test('parsePotensiValue: rejects out of range, non-numeric, negative', () => {
		expect(parsePotensiValue('101').ok).toBe(false);
		expect(parsePotensiValue('-1').ok).toBe(false);
		expect(parsePotensiValue('abc').ok).toBe(false);
		expect(parsePotensiValue('').ok).toBe(false);
	});
});
