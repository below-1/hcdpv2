import { describe, expect, test } from 'bun:test';
import { penugasanCreateSchema, penugasanUpdateSchema, penugasanSchema } from './penugasan';

describe('penugasan schemas', () => {
	test('create requires asnId and penilaiId', () => {
		expect(penugasanCreateSchema.safeParse({ asnId: 'a1', penilaiId: 'u1' }).success).toBe(true);
		expect(penugasanCreateSchema.safeParse({ asnId: 'a1' }).success).toBe(false);
		expect(penugasanCreateSchema.safeParse({}).success).toBe(false);
	});

	test('update requires non-empty penilaiId', () => {
		expect(penugasanUpdateSchema.safeParse({ penilaiId: 'u2' }).success).toBe(true);
		expect(penugasanUpdateSchema.safeParse({ penilaiId: '' }).success).toBe(false);
		expect(penugasanUpdateSchema.safeParse({}).success).toBe(false);
	});

	test('penugasan DTO rejects invalid status', () => {
		const valid = {
			id: 'p1',
			sesiId: 's1',
			asnId: 'a1',
			penilaiId: 'u1',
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
			inputLocked: false
		};
		expect(penugasanSchema.safeParse(valid).success).toBe(true);
		expect(penugasanSchema.safeParse({ ...valid, status: 'done' }).success).toBe(false);
	});
});
