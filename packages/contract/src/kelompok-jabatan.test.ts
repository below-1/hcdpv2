import { describe, expect, test } from 'bun:test';
import { kelompokJabatanCreateSchema, setDefaultKompetensiSchema } from './kelompok-jabatan';

describe('kelompok-jabatan schemas', () => {
	test('create accepts valid payload', () => {
		expect(kelompokJabatanCreateSchema.safeParse({ nama: 'Pelaksana' }).success).toBe(true);
	});

	test('create rejects missing/empty nama', () => {
		expect(kelompokJabatanCreateSchema.safeParse({}).success).toBe(false);
		expect(kelompokJabatanCreateSchema.safeParse({ nama: '' }).success).toBe(false);
	});

	test('set default kompetensi requires non-empty set', () => {
		const valid = {
			kompetensi: [
				{ kompetensiId: 'm1', kategori: 'manajerial', nilaiStandard: 4 },
				{ kompetensiId: 't1', kategori: '360', nilaiStandard: 3.5 }
			]
		};
		expect(setDefaultKompetensiSchema.safeParse(valid).success).toBe(true);

		expect(setDefaultKompetensiSchema.safeParse({ kompetensi: [] }).success).toBe(false);
		expect(
			setDefaultKompetensiSchema.safeParse({ kompetensi: [{ kompetensiId: 'm1', kategori: 'bidang', nilaiStandard: 4 }] }).success
		).toBe(false);
		expect(
			setDefaultKompetensiSchema.safeParse({ kompetensi: [{ kompetensiId: 'm1', kategori: 'manajerial', nilaiStandard: '4' }] }).success
		).toBe(false);
	});
});
