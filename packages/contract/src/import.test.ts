import { describe, expect, test } from 'bun:test';
import { importResponseSchema, importPreviewSchema } from './import';

function importResult() {
	return {
		batch: {
			id: 'b1',
			fileNama: 'asn.tsv',
			fileTanggal: '2026-08-07T00:00:00.000Z',
			jumlahBaris: 5,
			jumlahAsnBaru: 3,
			jumlahAsnDiupdate: 1,
			jumlahGagal: 1,
			status: 'sebagian'
		},
		errors: [{ baris: 4, nip: '198001012006041001', error: 'NIP duplikat' }],
		autoCreatedJabatan: [{ id: 'j9', kode: '9', nama: 'Analis Baru', kelompokJabatanId: null, autoCreated: true }]
	};
}

describe('import schemas', () => {
	test('import response parses a valid result', () => {
		expect(importResponseSchema.safeParse(importResult()).success).toBe(true);
	});

	test('import response rejects invalid status and negative counts', () => {
		const badStatus = importResult();
		badStatus.batch.status = 'batal';
		expect(importResponseSchema.safeParse(badStatus).success).toBe(false);

		const badCount = importResult();
		badCount.batch.jumlahAsnBaru = -1;
		expect(importResponseSchema.safeParse(badCount).success).toBe(false);
	});

	test('preview rejects errors with invalid baris', () => {
		const preview: Record<string, unknown> = {
			...importResult(),
			batch: undefined
		};
		expect(importPreviewSchema.safeParse(preview).success).toBe(false);
	});

	test('preview parses a valid result without batch', () => {
		const valid: Record<string, unknown> = {
			jumlahBaris: 5,
			jumlahAsnBaru: 3,
			jumlahAsnDiupdate: 1,
			jumlahGagal: 1,
			status: 'sebagian',
			errors: [{ baris: 4, nip: '198001012006041001', error: 'NIP duplikat' }],
			autoCreatedJabatan: [{ id: 'j9', kode: '9', nama: 'Analis Baru', kelompokJabatanId: null, autoCreated: true }]
		};
		expect(importPreviewSchema.safeParse(valid).success).toBe(true);

		const badErrors = { ...valid, errors: [{ baris: 0, error: 'NIP duplikat' }] };
		expect(importPreviewSchema.safeParse(badErrors).success).toBe(false);
	});
});
