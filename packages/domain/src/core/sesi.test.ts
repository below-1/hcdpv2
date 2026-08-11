import { describe, expect, test } from 'bun:test';
import type { StatusSesi } from '../enums';
import { canFinalize, canTransition, canUpdateBobot, nextStatusAfterSubmit } from './sesi';

describe('core/sesi transitions', () => {
	test('canTransition: draft and aktif interchangable', () => {
		expect(canTransition('draft', 'aktif')).toBe(true);
		expect(canTransition('aktif', 'draft')).toBe(true);
		expect(canTransition('draft', 'draft')).toBe(true);
		expect(canTransition('aktif', 'aktif')).toBe(true);
	});

	test('canTransition: locked statuses cannot be toggled to draft/aktif', () => {
		expect(canTransition('menunggu_finalisasi', 'draft')).toBe(false);
		expect(canTransition('menunggu_finalisasi', 'aktif')).toBe(false);
		expect(canTransition('selesai', 'draft')).toBe(false);
		expect(canTransition('selesai', 'aktif')).toBe(false);
	});

	test('canTransition: finalize/selesai never reached via PATCH toggle', () => {
		expect(canTransition('aktif', 'selesai')).toBe(false);
		expect(canTransition('aktif', 'menunggu_finalisasi')).toBe(false);
	});

	test('canFinalize: only from menunggu_finalisasi', () => {
		expect(canFinalize('menunggu_finalisasi')).toBe(true);
		for (const s of ['draft', 'aktif', 'selesai'] as StatusSesi[]) {
			expect(canFinalize(s)).toBe(false);
		}
	});

	test('canUpdateBobot: locked when waiting/finalized', () => {
		expect(canUpdateBobot('draft')).toBe(true);
		expect(canUpdateBobot('aktif')).toBe(true);
		expect(canUpdateBobot('menunggu_finalisasi')).toBe(false);
		expect(canUpdateBobot('selesai')).toBe(false);
	});

	test('nextStatusAfterSubmit: aktif + all disubmit => menunggu_finalisasi', () => {
		expect(nextStatusAfterSubmit(['disubmit', 'disubmit'])).toBe('menunggu_finalisasi');
	});

	test('nextStatusAfterSubmit: not all disubmit => no advance', () => {
		expect(nextStatusAfterSubmit(['disubmit', 'belum'])).toBeNull();
		expect(nextStatusAfterSubmit(['belum'])).toBeNull();
	});

	test('nextStatusAfterSubmit: no assignments => no advance', () => {
		expect(nextStatusAfterSubmit([])).toBeNull();
	});
});
