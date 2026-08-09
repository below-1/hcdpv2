import { describe, expect, test } from 'bun:test';
import { MemoryDb, createMemoryRepositories } from '../infra/memory';
import { potensiBatchService } from './potensiBatch';

describe('potensiBatchService', () => {
	test('imports batch CSV and exports matching CSV', async () => {
		const db = new MemoryDb();
		db.asn.set('a1', {
			id: 'a1',
			nip: '198001012006041001',
			nama: 'Budi Santoso',
			pangkat: null,
			golonganRuang: null,
			jabatanId: null,
			jenisJabatan: null,
			pendidikanTerakhir: null,
			bidangKeilmuan: null,
			unitOrganisasi: null,
			diklatTeknis: [],
			diklatManajerial: [],
			diklatFungsional: [],
			pengalamanJabatan: null,
			kategoriNilaiSKP: null,
			predikatKinerja: null,
			createdAt: '2026-08-01T00:00:00Z',
			updatedAt: '2026-08-01T00:00:00Z'
		});
		db.sesi.set('s1', {
			id: 's1',
			nama: 'Sesi 1',
			periode: '2026',
			status: 'aktif',
			createdAt: '2026-08-01T00:00:00Z',
			finalizedAt: null
		});
		db.penugasan.set('p1', {
			id: 'p1',
			sesiId: 's1',
			asnId: 'a1',
			penilaiId: 'u1',
			standarSnapshotId: 'st1',
			asnSnapshot: {
				pangkat: null,
				golonganRuang: null,
				pendidikanTerakhir: null,
				bidangKeilmuan: null,
				pengalamanJabatan: null,
				kategoriNilaiSKP: null,
				predikatKinerja: null,
				diklatTeknis: [],
				diklatManajerial: [],
				diklatFungsional: []
			},
			status: 'belum',
			inputLocked: false
		});

		const repos = createMemoryRepositories(db);
		const service = potensiBatchService(repos);

		const csvContent = [
			'NIP,KB,KK,MM,PK,POL,TEG,PD,KD,TAAT,SE,DTS,MB,ID',
			'198001012006041001,80,80,80,80,80,80,80,80,80,80,80,80,80'
		].join('\n');

		const importRes = await service.importBatchCsv('s1', csvContent);
		expect(importRes.importedCount).toBe(1);
		expect(importRes.errors).toEqual([]);

		const stored = await repos.penilaian.getPotensi('p1');
		expect(stored).not.toBeNull();
		expect(stored?.skor).toBe(80);
		expect(stored?.items.KB).toBe(80);

		const exportedCsv = await service.exportBatchCsv('s1');
		expect(exportedCsv).toContain('198001012006041001');
		expect(exportedCsv).toContain('80');
	});
});
