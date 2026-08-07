import { describe, expect, test } from 'bun:test';
import { standarSchema, standarUpdateSchema, standarKompetensiInputSchema, standarDiklatInputSchema } from './standar';

function standarFixture() {
	return {
		id: 's1',
		jabatanId: 'j1',
		versi: 1,
		aktif: true,
		ikhtisar: null,
		urusanPemerintah: 'Tata Usaha',
		createdAt: '2026-08-07T00:00:00.000Z',
		bidangs: [{ id: 'sb1', standarId: 's1', kompetensiId: 'k1', levelWajib: 'BAIK' }],
		diklats: [
			{ id: 'sd1', standarId: 's1', jenis: 'teknis', modeKonten: 'daftar', daftar: ['Pelayanan Prima'], deskripsi: null, kepentingan: 'Penting' }
		],
		syarats: [{ id: 'ss1', standarId: 's1', item: 'pangkat', nilai: 'Penata Muda', kepentingan: 'Penting' }],
		overrides: [{ id: 'so1', standarId: 's1', kompetensiId: 'm1', kategori: 'manajerial', nilaiStandard: 4 }]
	};
}

describe('standar schemas', () => {
	test('standar DTO parses a full valid standar', () => {
		const result = standarSchema.safeParse(standarFixture());
		expect(result.success).toBe(true);
		if (result.success) {
			expect(result.data.versi).toBe(1);
		}
	});

	test('standar DTO rejects invalid enum values', () => {
		const badLevel = standarFixture();
		badLevel.bidangs[0].levelWajib = 'LUAR BIASA';
		expect(standarSchema.safeParse(badLevel).success).toBe(false);

		const badMode = standarFixture();
		badMode.diklats[0].modeKonten = 'list';
		expect(standarSchema.safeParse(badMode).success).toBe(false);

		const badOverride = standarFixture();
		badOverride.overrides[0].kategori = 'bidang';
		expect(standarSchema.safeParse(badOverride).success).toBe(false);
	});

	test('standar DTO rejects non-boolean aktif', () => {
		const bad = standarFixture();
		// @ts-expect-error - intentionally wrong type
		bad.aktif = 'yes';
		expect(standarSchema.safeParse(bad).success).toBe(false);
	});

	test('update schema accepts block inputs and rejects invalid levelWajib', () => {
		const valid = {
			bidangs: [{ kompetensiId: 'k1', levelWajib: 'CUKUP' }],
			diklats: [{ jenis: 'fungsional', modeKonten: 'deskripsi', deskripsi: 'x', kepentingan: 'Mutlak' }]
		};
		expect(standarUpdateSchema.safeParse(valid).success).toBe(true);

		const bad = { bidangs: [{ kompetensiId: 'k1', levelWajib: 'RENDAH' }] };
		expect(standarUpdateSchema.safeParse(bad).success).toBe(false);
	});

	test('kompetensi input and diklat input reject invalid values', () => {
		expect(standarKompetensiInputSchema.safeParse({ kompetensiId: 'k1', levelWajib: 'BAIK' }).success).toBe(true);
		expect(standarKompetensiInputSchema.safeParse({ kompetensiId: 'k1', levelWajib: 'BAGUS' }).success).toBe(false);
		expect(standarDiklatInputSchema.safeParse({ jenis: 'teknis', modeKonten: 'daftar', kepentingan: 'Penting' }).success).toBe(true);
		expect(standarDiklatInputSchema.safeParse({ jenis: 'koding', modeKonten: 'daftar', kepentingan: 'Penting' }).success).toBe(false);
	});
});
