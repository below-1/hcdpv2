import { describe, expect, test } from 'bun:test';
import { sesiRekapResponseSchema } from './rekap';

const validPayload = {
	sesiId: 'se-1',
	sesiNama: 'Sesi Penilaian 2026-1',
	columns: {
		bidang: ['k-bidang-1', 'k-bidang-2'],
		manajerial: ['k-manajerial-1'],
		'360': ['k-360-1']
	},
	rows: [
		{
			penugasanId: 'p-1',
			status: 'disubmit',
			asn: { id: 'a-1', nip: '199001012019031001', nama: 'Budi Santoso', jabatanId: 'j-1', jabatanNama: 'Analis Kebijakan' },
			nilai: {
				bidang: { 'k-bidang-1': 3, 'k-bidang-2': null },
				manajerial: { 'k-manajerial-1': 4 },
				'360': {},
				diklat: { teknis: 4, manajerial: 0 },
				syarat: { pengalaman: 25, pangkat: null },
				potensi: { KB: 80 }
			},
			totals: { bidang: 3, manajerial: 4, '360': 0, diklat: 4, syarat: 25, potensi: 80 },
			skorAkhir: 85.5,
			kategoriPotensi: 'Potensial Tinggi',
			box: 9
		},
		{
			penugasanId: 'p-2',
			status: 'belum',
			asn: { id: 'a-2', nip: '199002022020031002', nama: 'Siti Rahayu', jabatanId: null, jabatanNama: null },
			nilai: { bidang: {}, manajerial: {}, '360': {}, diklat: {}, syarat: {}, potensi: {} },
			totals: { bidang: 0, manajerial: 0, '360': 0, diklat: 0, syarat: 0, potensi: 0 },
			skorAkhir: null,
			kategoriPotensi: null,
			box: null
		}
	]
};

describe('sesiRekapResponseSchema', () => {
	test('parses a valid rekap payload', () => {
		const parsed = sesiRekapResponseSchema.safeParse(validPayload);
		expect(parsed.success).toBe(true);
		if (!parsed.success) throw new Error('expected success');
		expect(parsed.data.rows).toHaveLength(2);
	});

	test('rejects unknown status value', () => {
		const bad: unknown = structuredClone(validPayload);
		if (!isRecord(bad) || !isRecord(bad.rows)) throw new Error('bad shape');
		const first = bad.rows[0];
		if (!isRecord(first)) throw new Error('bad shape');
		first.status = 'disetujui';
		expect(sesiRekapResponseSchema.safeParse(bad).success).toBe(false);
	});

	test('rejects non-numeric nilai values', () => {
		const bad: unknown = structuredClone(validPayload);
		if (!isRecord(bad) || !isRecord(bad.rows)) throw new Error('bad shape');
		const first = bad.rows[0];
		if (!isRecord(first)) throw new Error('bad shape');
		const nilai = first.nilai;
		if (!isRecord(nilai)) throw new Error('bad shape');
		const diklat = nilai.diklat;
		if (!isRecord(diklat)) throw new Error('bad shape');
		diklat.teknis = 'empat';
		expect(sesiRekapResponseSchema.safeParse(bad).success).toBe(false);
	});
});

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null;
}
