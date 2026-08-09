import { describe, expect, test } from 'bun:test';
import { asnSchema, asnListQuerySchema, asnUpdateSchema } from './asn';

function asnFixture() {
	return {
		id: 'a1',
		nip: '198001012006041001',
		nama: 'Budi Santoso',
		pangkat: 'Penata Muda',
		golonganRuang: 'IIIa',
		jabatanId: 'j1',
		jenisJabatan: 'Pelaksana',
		pendidikanTerakhir: 'S1/D4',
		bidangKeilmuan: 'Manajemen',
		unitOrganisasi: 'Biro SDM',
		diklatTeknis: ['Pelayanan Prima'],
		diklatManajerial: [],
		diklatFungsional: [],
		pengalamanJabatan: '5 tahun di bidang kepegawaian',
		kategoriNilaiSKP: 'Sangat Baik',
		predikatKinerja: 'Diatas Ekspektasi',
		createdAt: '2026-08-07T00:00:00.000Z',
		updatedAt: '2026-08-07T00:00:00.000Z'
	};
}

describe('asn schemas', () => {
	test('asn DTO parses a valid profile', () => {
		expect(asnSchema.safeParse(asnFixture()).success).toBe(true);
	});

	test('asn DTO rejects invalid kategoriNilaiSKP and non-array diklat', () => {
		const badSkp: Record<string, unknown> = asnFixture();
		badSkp.kategoriNilaiSKP = 'Luar Biasa';
		expect(asnSchema.safeParse(badSkp).success).toBe(false);

		const badDiklat: Record<string, unknown> = asnFixture();
		badDiklat.diklatTeknis = 'Pelayanan Prima';
		expect(asnSchema.safeParse(badDiklat).success).toBe(false);
	});

	test('list query coerces numbers and defaults', () => {
		const parsed = asnListQuerySchema.safeParse({ q: 'budi', page: '2', pageSize: '50' });
		expect(parsed.success).toBe(true);
		if (parsed.success) {
			expect(parsed.data.page).toBe(2);
			expect(parsed.data.pageSize).toBe(50);
		}
		const empty = asnListQuerySchema.safeParse({});
		expect(empty.success).toBe(true);
		if (empty.success) {
			expect(empty.data.page).toBe(1);
			expect(empty.data.pageSize).toBe(20);
		}
	});

	test('asnUpdateSchema validates partial profile update', () => {
		expect(asnUpdateSchema.safeParse({ nama: 'Budi Santoso Edit', pangkat: 'Penata' }).success).toBe(true);
		expect(asnUpdateSchema.safeParse({ nama: '' }).success).toBe(false);
	});
});
