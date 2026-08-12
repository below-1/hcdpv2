import { describe, expect, it } from 'bun:test';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { freshSetup } from '../../test-setup';
import { createTestDb } from '../../db/test-db';
import { createDrizzleRepositories } from './repos';

async function emptyRepos() {
	const db = createTestDb();
	await migrate(db, { migrationsFolder: './drizzle' });
	return createDrizzleRepositories(db);
}

describe('JabatanRepo.maxKode', () => {
	it('returns 0 on empty table', async () => {
		const repos = await emptyRepos();
		expect(await repos.jabatan.maxKode()).toBe(0);
	});

	it('returns max numeric kode ignoring non-numeric', async () => {
		const repos = await emptyRepos();
		await repos.jabatan.create({ kode: '3', nama: 'a', kelompokJabatanId: null });
		await repos.jabatan.create({ kode: 'abc', nama: 'b', kelompokJabatanId: null });
		await repos.jabatan.create({ kode: 'x7', nama: 'c', kelompokJabatanId: null });
		await repos.jabatan.create({ kode: '15', nama: 'd', kelompokJabatanId: null });
		expect(await repos.jabatan.maxKode()).toBe(15);
	});

	it('returns 0 when all kodes are non-numeric', async () => {
		const repos = await emptyRepos();
		await repos.jabatan.create({ kode: 'abc', nama: 'a', kelompokJabatanId: null });
		await repos.jabatan.create({ kode: 'xyz', nama: 'b', kelompokJabatanId: null });
		expect(await repos.jabatan.maxKode()).toBe(0);
	});
});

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
