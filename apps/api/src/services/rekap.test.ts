import { describe, expect, test } from 'bun:test';
import { createSeed } from '../seed';
import { createMemoryRepositories } from '../infra/memory';
import type { Repositories } from '../domain/ports';
import { rekapService } from './rekap';

function makeRepos(): Repositories {
	return createMemoryRepositories(createSeed().db);
}

describe('rekap service', () => {
	test('returns all penugasan rows of a sesi with identity columns', async () => {
		const data = await rekapService(makeRepos()).getSesiRekap('se-1');

		expect(data.sesiId).toBe('se-1');
		expect(data.rows).toHaveLength(2);
		expect(data.columns.bidang).toHaveLength(8);
		expect(data.columns.manajerial).toHaveLength(8);
		expect(data.columns['360']).toHaveLength(8);

		const p2 = data.rows.find((r) => r.penugasanId === 'p-2');
		expect(p2?.asn.nama).toBe('Siti Rahayu');
		expect(p2?.status).toBe('disubmit');
		expect(p2?.nilai.bidang['k-bidang-1']).toBe(3);
	});

	test('computes per-dimension totals as sum of nilaiKonversi (0 for missing)', async () => {
		const data = await rekapService(makeRepos()).getSesiRekap('se-1');

		const p2 = data.rows.find((r) => r.penugasanId === 'p-2')!;
		expect(p2.totals.bidang).toBe(24);
		expect(p2.totals.manajerial).toBe(24);
		expect(p2.totals['360']).toBe(24);
		expect(p2.totals.diklat).toBe(4);
		expect(p2.totals.syarat).toBe(125);

		const p1 = data.rows.find((r) => r.penugasanId === 'p-1')!;
		expect(p1.totals.diklat).toBe(7);
		expect(p1.totals.bidang).toBe(0);
	});

	test('leaves nilai maps empty for unscored penugasan', async () => {
		const data = await rekapService(makeRepos()).getSesiRekap('se-2');
		const p3 = data.rows.find((r) => r.penugasanId === 'p-3')!;
		expect(p3.status).toBe('belum');
		expect(p3.nilai.bidang).toEqual({});
		expect(p3.nilai.diklat).toEqual({});
		expect(p3.totals.syarat).toBe(0);
	});
});
