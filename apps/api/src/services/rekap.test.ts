import { describe, expect, test } from 'bun:test';
import { createSeed } from '../seed';
import { createMemoryRepositories } from '../infra/memory';
import type { Repositories } from '../boundary/ports';
import { rekapService } from './rekap';

function makeRepos(): Repositories {
	return createMemoryRepositories(createSeed().db);
}

function sumValues(map: Record<string, number | null>): number {
	return Object.values(map).reduce<number>((acc, v) => acc + (v ?? 0), 0);
}

describe('rekap service', () => {
	test('returns all penugasan rows of a sesi, all submitted, with identity columns', async () => {
		const data = await rekapService(makeRepos()).getSesiRekap('se-1');

		expect(data.sesiId).toBe('se-1');
		expect(data.rows).toHaveLength(350);
		expect(data.columns.bidang).toHaveLength(8);
		expect(data.columns.manajerial).toHaveLength(8);
		expect(data.columns['360']).toHaveLength(8);
		expect(data.rows.every((r) => r.status === 'belum')).toBe(true);

		const p2 = data.rows.find((r) => r.penugasanId === 'p-2');
		expect(p2?.asn.nama).toBe('Siti Rahayu');
		expect(p2?.status).toBe('belum');
	});

	test('populates a full matrix for every submitted penugasan', async () => {
		const data = await rekapService(makeRepos()).getSesiRekap('se-2');

		expect(data.rows).toHaveLength(350);
		expect(data.rows.every((r) => r.status === 'belum')).toBe(true);

		for (const row of data.rows) {
			expect(Object.keys(row.nilai.bidang)).toHaveLength(8);
			expect(Object.keys(row.nilai.manajerial)).toHaveLength(8);
			expect(Object.keys(row.nilai['360'])).toHaveLength(8);
			expect(Object.keys(row.nilai.diklat)).toHaveLength(3);
			expect(Object.keys(row.nilai.syarat)).toHaveLength(5);
			expect(Object.values(row.nilai.bidang).every((v) => typeof v === 'number')).toBe(true);
			expect(Object.values(row.nilai.manajerial).every((v) => typeof v === 'number')).toBe(true);
			expect(Object.values(row.nilai['360']).every((v) => typeof v === 'number')).toBe(true);
			expect(Object.values(row.nilai.diklat).every((v) => typeof v === 'number')).toBe(true);
			expect(Object.values(row.nilai.syarat).every((v) => typeof v === 'number')).toBe(true);
		}
	});

	test('totals are the sum of each dimension nilai map', async () => {
		const data = await rekapService(makeRepos()).getSesiRekap('se-1');

		for (const row of data.rows) {
			expect(row.totals.bidang).toBe(sumValues(row.nilai.bidang));
			expect(row.totals.manajerial).toBe(sumValues(row.nilai.manajerial));
			expect(row.totals['360']).toBe(sumValues(row.nilai['360']));
			expect(row.totals.diklat).toBe(sumValues(row.nilai.diklat));
			expect(row.totals.syarat).toBe(sumValues(row.nilai.syarat));
		}

		const p1 = data.rows.find((r) => r.penugasanId === 'p-1')!;
		expect(p1.totals.syarat).toBeGreaterThan(0);
		expect(p1.totals.bidang).toBeGreaterThan(0);
	});

	test('rows carry kategoriPotensi and box for complete assessments', async () => {
		const data = await rekapService(makeRepos()).getSesiRekap('se-1');

		const p1 = data.rows.find((r) => r.penugasanId === 'p-1')!;
		expect(p1.skorAkhir).not.toBeNull();
		expect(p1.kategoriPotensi).not.toBeNull();
		expect(p1.box).not.toBeNull();
		expect(p1.box).toBeGreaterThanOrEqual(1);
		expect(p1.box).toBeLessThanOrEqual(9);
	});
});
