import { describe, expect, test } from 'bun:test';
import { freshSetup } from '../test-setup';
import { potensiBatchService } from './potensiBatch';

describe('potensiBatchService', () => {
	test('imports batch CSV and exports matching CSV', async () => {
		const { repos } = await freshSetup();
		const service = potensiBatchService(repos);

		const csvContent = [
			'NIP,KB,KK,MM,PK,POL,TEG,PD,KD,TAAT,SE,DTS,MB,ID',
			'198001012006041001,80,80,80,80,80,80,80,80,80,80,80,80,80'
		].join('\n');

		const importRes = await service.importBatchCsv('se-1', csvContent);
		expect(importRes.importedCount).toBe(1);
		expect(importRes.errors).toEqual([]);

		const stored = await repos.penilaian.getPotensi('p-1');
		expect(stored).not.toBeNull();
		expect(stored?.skor).toBe(80);
		expect(stored?.items.KB).toBe(80);

		const exportedCsv = await service.exportBatchCsv('se-1');
		expect(exportedCsv).toContain('198001012006041001');
		expect(exportedCsv).toContain('80');
	});
});
