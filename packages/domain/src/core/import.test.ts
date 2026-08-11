import { describe, expect, test } from 'bun:test';
import { deriveImportStatus, isValidNip } from './import';

describe('core/import', () => {
	test('deriveImportStatus: all failed => gagal', () => {
		expect(deriveImportStatus(5, 5)).toBe('gagal');
	});

	test('deriveImportStatus: zero rows => gagal (all failed trivially)', () => {
		expect(deriveImportStatus(0, 0)).toBe('gagal');
	});

	test('deriveImportStatus: partial => sebagian', () => {
		expect(deriveImportStatus(5, 2)).toBe('sebagian');
	});

	test('deriveImportStatus: none failed => berhasil', () => {
		expect(deriveImportStatus(5, 0)).toBe('berhasil');
	});

	test('isValidNip: rejects blank', () => {
		expect(isValidNip('')).toBe(false);
		expect(isValidNip('   ')).toBe(false);
		expect(isValidNip('196801011998031001')).toBe(true);
	});
});
