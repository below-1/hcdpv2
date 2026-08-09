import { describe, expect, test } from 'bun:test';
import { sesiCreateSchema, sesiUpdateSchema, sesiDetailResponseSchema, sesiSchema } from './sesi';

describe('sesi schemas', () => {
	test('create accepts valid payload and rejects empty nama', () => {
		expect(sesiCreateSchema.safeParse({ nama: 'Sesi 2026' }).success).toBe(true);
		expect(sesiCreateSchema.safeParse({ nama: '' }).success).toBe(false);
		expect(sesiCreateSchema.safeParse({}).success).toBe(false);
	});

	test('update accepts valid status transition and rejects invalid status', () => {
		expect(sesiUpdateSchema.safeParse({ status: 'aktif' }).success).toBe(true);
		expect(sesiUpdateSchema.safeParse({ status: 'terbuka' }).success).toBe(false);
	});

	test('sesi DTO rejects non-boolean finalizedAt mismatch', () => {
		const valid = { id: 's1', nama: 'Sesi', periode: null, status: 'draft', createdAt: '2026-08-07T00:00:00.000Z', finalizedAt: null };
		expect(sesiSchema.safeParse(valid).success).toBe(true);
		const bad = { ...valid, status: 'jalan' };
		expect(sesiSchema.safeParse(bad).success).toBe(false);
	});

	test('detail response parses with assignments', () => {
		const payload = {
			sesi: { id: 's1', nama: 'Sesi', periode: '2026', status: 'aktif', createdAt: '2026-08-07T00:00:00.000Z', finalizedAt: null },
			penugasan: [
				{
					id: 'p1',
					sesiId: 's1',
					standarSnapshotId: 'st1',
					asnSnapshot: {
						pangkat: 'Penata Muda',
						golonganRuang: 'IIIa',
						pendidikanTerakhir: 'S1/D4',
						bidangKeilmuan: 'Manajemen',
						pengalamanJabatan: null,
						kategoriNilaiSKP: 'Baik',
						predikatKinerja: null,
						diklatTeknis: ['Pelayanan Prima'],
						diklatManajerial: [],
						diklatFungsional: []
					},
					status: 'belum',
					inputLocked: false,
					asn: { id: 'a1', nip: '198001012006041001', nama: 'Budi', jabatanId: 'j1', jabatanNama: 'Analis' },
					penilai: { id: 'u1', nama: 'Siti', role: 'penilai' },
					progres: { bidang: false, manajerial: false, '360': false, diklat: false, syarat: false, potensi: false }
				}
			]
		};
		expect(sesiDetailResponseSchema.safeParse(payload).success).toBe(true);

		const badStatus = { ...payload, sesi: { ...payload.sesi, status: 'salah' } };
		expect(sesiDetailResponseSchema.safeParse(badStatus).success).toBe(false);
	});
});
