import { describe, expect, it } from 'bun:test';
import { boxKategori } from '@hcdp/domain';
import { freshSetup } from '../test-setup';
import { agregasiService } from './agregasi';
import { sesiService } from './sesi';

describe('agregasiService', () => {
	it('calculates live aggregation for penugasan p-1', async () => {
		const { repos } = await freshSetup();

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
		const { repos } = await freshSetup();

		const result = await agregasiService(repos).getAgregasiForPenugasan('p-1');

		expect(result.final).not.toBeNull();
		expect(result.kategoriPotensi).not.toBeNull();
		expect(result.box).toBe(boxKategori(result.kategoriPotensi, 'Diatas Ekspektasi'));
	});

	it('keeps box null when predikat kinerja snapshot is empty', async () => {
		const { repos } = await freshSetup();

		const p = await repos.penugasan.get('p-1');
		await repos.penugasan.update('p-1', { asnSnapshot: { ...p.asnSnapshot, predikatKinerja: null } });

		const result = await agregasiService(repos).getAgregasiForPenugasan('p-1');
		expect(result.kategoriPotensi).not.toBeNull();
		expect(result.box).toBeNull();
	});

	it('getAgregasiForPenugasans matches per-penugasan output', async () => {
		const { repos } = await freshSetup();

		const service = agregasiService(repos);
		const ids = ['p-1', 'p-2', 'p-3'];
		const batch = await service.getAgregasiForPenugasans(ids);

		expect(batch.size).toBe(3);
		for (const id of ids) {
			expect(batch.get(id)).toEqual(await service.getAgregasiForPenugasan(id));
		}
	});

	it('getAgregasiForPenugasans returns empty map for empty ids', async () => {
		const { repos } = await freshSetup();

		const batch = await agregasiService(repos).getAgregasiForPenugasans([]);
		expect(batch.size).toBe(0);
	});

	it('rejects weight update on finalized/selesai sesi', async () => {
		const { repos } = await freshSetup();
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
