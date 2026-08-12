import { describe, expect, it } from 'bun:test';
import { freshSetup } from '../../test-setup';

describe('batch repo methods', () => {
	it('listKompetensiFor groups by penugasanId and matches per-item list', async () => {
		const { repos } = await freshSetup();
		const ids = ['p-1', 'p-2'];
		const map = await repos.penilaian.listKompetensiFor(ids);
		expect([...map.keys()].sort()).toEqual(ids);
		for (const id of ids) {
			expect(map.get(id)).toEqual(await repos.penilaian.listKompetensi(id));
		}
	});

	it('listDiklatFor groups by penugasanId and matches per-item list', async () => {
		const { repos } = await freshSetup();
		const ids = ['p-1', 'p-2'];
		const map = await repos.penilaian.listDiklatFor(ids);
		expect([...map.keys()].sort()).toEqual(ids);
		for (const id of ids) {
			expect(map.get(id)).toEqual(await repos.penilaian.listDiklat(id));
		}
	});

	it('listSyaratFor groups by penugasanId and matches per-item list', async () => {
		const { repos } = await freshSetup();
		const ids = ['p-1', 'p-2'];
		const map = await repos.penilaian.listSyaratFor(ids);
		expect([...map.keys()].sort()).toEqual(ids);
		for (const id of ids) {
			expect(map.get(id)).toEqual(await repos.penilaian.listSyarat(id));
		}
	});

	it('listPotensiFor maps penugasanId to potensi and matches per-item', async () => {
		const { repos } = await freshSetup();
		const map = await repos.penilaian.listPotensiFor(['p-1', 'p-2']);
		expect(map.get('p-1')).toEqual((await repos.penilaian.getPotensi('p-1'))!);
		expect(map.get('p-2')).toEqual((await repos.penilaian.getPotensi('p-2'))!);
	});

	it('batch methods return empty for empty ids', async () => {
		const { repos } = await freshSetup();
		expect((await repos.penilaian.listKompetensiFor([])).size).toBe(0);
		expect((await repos.penilaian.listDiklatFor([])).size).toBe(0);
		expect((await repos.penilaian.listSyaratFor([])).size).toBe(0);
		expect((await repos.penilaian.listPotensiFor([])).size).toBe(0);
		expect(await repos.standar.getMany([])).toEqual([]);
		expect(await repos.sesi.getMany([])).toEqual([]);
		expect(await repos.penugasan.getMany([])).toEqual([]);
	});
});
