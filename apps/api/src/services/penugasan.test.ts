import { describe, expect, it } from 'bun:test';
import { isDiklatEmpty, isSyaratEmpty } from '@hcdp/domain';
import { freshSetup } from '../test-setup';
import { penugasanService } from './penugasan';

describe('penugasanService listItems batch path', () => {
	it('matches manual per-penugasan composition', async () => {
		const { repos } = await freshSetup();
		const service = penugasanService(repos);

		const items = await service.listItems('se-1');
		expect(items.length).toBeGreaterThan(0);

		for (const item of items) {
			const p = await repos.penugasan.get(item.id);
			const asn = await repos.asn.get(p.asnId);
			const penilai = await repos.pengguna.get(p.penilaiId);
			const jabatan = asn.jabatanId ? await repos.jabatan.get(asn.jabatanId) : null;
			const snapshot = await repos.standar.get(p.standarSnapshotId);
			const manajerial = await repos.kompetensi.listByKategori('manajerial');
			const tigaEnamNol = await repos.kompetensi.listByKategori('360');
			const [rowsK, rowsD, rowsS, potensi] = await Promise.all([
				repos.penilaian.listKompetensi(p.id),
				repos.penilaian.listDiklat(p.id),
				repos.penilaian.listSyarat(p.id),
				repos.penilaian.getPotensi(p.id)
			]);

			expect(item.id).toBe(p.id);
			expect(item.asn).toEqual({ id: asn.id, nip: asn.nip, nama: asn.nama, jabatanId: asn.jabatanId, jabatanNama: jabatan?.nama ?? null });
			expect(item.penilai).toEqual({ id: penilai.id, nama: penilai.nama, role: penilai.role });
			expect(item.progres).toEqual({
				bidang: snapshot.bidangs.every((b) => rowsK.some((r) => r.kategori === 'bidang' && r.kompetensiId === b.kompetensiId && r.label !== null)),
				manajerial: manajerial.every((m) => rowsK.some((r) => r.kategori === 'manajerial' && r.kompetensiId === m.id && r.label !== null)),
				'360': tigaEnamNol.every((t) => rowsK.some((r) => r.kategori === '360' && r.kompetensiId === t.id && r.label !== null)),
				diklat: snapshot.diklats.filter((d) => !isDiklatEmpty(d)).every((d) => rowsD.some((r) => r.jenis === d.jenis && r.skalaNilai !== null)),
				syarat: snapshot.syarats.filter((s) => !isSyaratEmpty(s)).every((s) => rowsS.some((r) => r.item === s.item && r.skalaNilai !== null)),
				potensi: potensi !== null
			});
		}
	});

	it('returns empty for sesi without penugasans', async () => {
		const { repos } = await freshSetup();
		const service = penugasanService(repos);
		expect(await service.listItems('se-tidak-ada')).toEqual([]);
		expect(await service.listItemsByPenilaiInSesi('se-1', 'u-tidak-ada')).toEqual([]);
	});
});
