import { describe, expect, it } from 'bun:test';
import { boxKategori } from '@hcdp/domain';
import { createMemoryRepositories } from '../infra/memory';
import { createSeed } from '../seed';
import { agregasiService } from './agregasi';
import { sesiService } from './sesi';

describe('agregasiService', () => {
	it('calculates live aggregation for penugasan p-1', async () => {
		const seed = createSeed();
		const repos = createMemoryRepositories(seed.db);

		const service = agregasiService(repos);
		const result = await service.getAgregasiForPenugasan('p-1');

		expect(result.bobot).toEqual({
			bidang: 20,
			manajerial: 20,
			'360': 20,
			diklat: 15,
			syarat: 15,
			potensi: 10
		});
		expect(result.dimensi.bidang.achievableMax).toBeGreaterThan(0);
	});

	it('fills kategoriPotensi and box from asn snapshot predikat kinerja', async () => {
		const seed = createSeed();
		const repos = createMemoryRepositories(seed.db);

		const result = await agregasiService(repos).getAgregasiForPenugasan('p-1');

		expect(result.final).not.toBeNull();
		expect(result.kategoriPotensi).not.toBeNull();
		expect(result.box).toBe(boxKategori(result.kategoriPotensi, 'Diatas Ekspektasi'));
	});

	it('keeps box null when predikat kinerja snapshot is empty', async () => {
		const seed = createSeed();
		const repos = createMemoryRepositories(seed.db);

		const p = await repos.penugasan.get('p-1');
		await repos.penugasan.update('p-1', { asnSnapshot: { ...p.asnSnapshot, predikatKinerja: null } });

		const result = await agregasiService(repos).getAgregasiForPenugasan('p-1');
		expect(result.kategoriPotensi).not.toBeNull();
		expect(result.box).toBeNull();
	});

	it('rejects weight update on finalized/selesai sesi', async () => {
		const seed = createSeed();
		const repos = createMemoryRepositories(seed.db);
		const sService = sesiService(repos);

		// set status to selesai
		await repos.sesi.update('se-1', { status: 'selesai' });

		expect(
			sService.updateBobot('se-1', {
				bidang: 30,
				manajerial: 20,
				'360': 20,
				diklat: 10,
				syarat: 10,
				potensi: 10
			})
		).rejects.toThrow('Tidak dapat mengubah bobot dimensi pada sesi berstatus "selesai"');
	});
});
