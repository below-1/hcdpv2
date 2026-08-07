import { describe, expect, test } from 'bun:test';
import { jabatanCreateSchema, jabatanSchema } from './jabatan';

describe('jabatan schemas', () => {
	test('create accepts valid payload', () => {
		expect(jabatanCreateSchema.safeParse({ kode: '1', nama: 'Analis Layanan Umum' }).success).toBe(true);
	});

	test('create rejects missing kode/nama', () => {
		expect(jabatanCreateSchema.safeParse({ nama: 'x' }).success).toBe(false);
		expect(jabatanCreateSchema.safeParse({ kode: '1' }).success).toBe(false);
		expect(jabatanCreateSchema.safeParse({ kode: '', nama: 'x' }).success).toBe(false);
	});

	test('jabatan DTO parses autoCreated flag and nullable kelompok', () => {
		const valid = { id: 'j1', kode: '1', nama: 'Analis', kelompokJabatanId: null, autoCreated: true };
		expect(jabatanSchema.safeParse(valid).success).toBe(true);
		const invalid = { ...valid, autoCreated: 'yes' };
		expect(jabatanSchema.safeParse(invalid).success).toBe(false);
	});
});
