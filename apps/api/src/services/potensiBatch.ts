import { POTENSI_ITEM_KEYS, type PotensiItemKey } from '@hcdp/domain';
import type { Repositories } from '../domain/ports';
import { validation } from '../domain/errors';

export function potensiBatchService(repos: Repositories) {
	async function importBatchCsv(sesiId: string, csvText: string): Promise<{ importedCount: number; errors: string[] }> {
		const lines = csvText.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
		if (lines.length === 0) {
			throw validation('File CSV kosong');
		}

		const header = lines[0].split(',').map((h) => h.trim().toUpperCase());
		const nipIdx = header.findIndex((h) => h === 'NIP');
		if (nipIdx === -1) {
			throw validation('Header CSV harus memiliki kolom NIP');
		}

		const keyIndices: Record<PotensiItemKey, number> = {} as any;
		for (const key of POTENSI_ITEM_KEYS) {
			const idx = header.indexOf(key);
			if (idx === -1) {
				throw validation(`Header CSV kurang kolom ${key}`);
			}
			keyIndices[key] = idx;
		}

		const penugasans = await repos.penugasan.list(sesiId);
		const errors: string[] = [];
		let importedCount = 0;

		for (let i = 1; i < lines.length; i++) {
			const parts = lines[i].split(',').map((p) => p.trim());
			const nip = parts[nipIdx];
			if (!nip) continue;

			const asn = await repos.asn.getByNip(nip);
			if (!asn) {
				errors.push(`Baris ${i + 1}: ASN NIP ${nip} tidak ditemukan`);
				continue;
			}

			const penugasan = penugasans.find((p) => p.asnId === asn.id);
			if (!penugasan) {
				errors.push(`Baris ${i + 1}: ASN NIP ${nip} tidak ditugaskan pada sesi ini`);
				continue;
			}

			const items: Record<PotensiItemKey, number> = {} as any;
			let lineValid = true;

			for (const key of POTENSI_ITEM_KEYS) {
				const raw = parts[keyIndices[key]];
				const num = parseInt(raw, 10);
				if (isNaN(num) || num < 0 || num > 100) {
					errors.push(`Baris ${i + 1}: Nilai ${key} (${raw}) harus integer 0-100`);
					lineValid = false;
					break;
				}
				items[key] = num;
			}

			if (lineValid) {
				await repos.penilaian.upsertPotensi(penugasan.id, items);
				importedCount++;
			}
		}

		return { importedCount, errors };
	}

	async function exportBatchCsv(sesiId: string): Promise<string> {
		const penugasans = await repos.penugasan.list(sesiId);
		const header = ['NIP', 'NAMA', ...POTENSI_ITEM_KEYS, 'SKOR_POTENSI'].join(',');
		const rows: string[] = [header];

		for (const p of penugasans) {
			const asn = await repos.asn.get(p.asnId);
			const potensi = await repos.penilaian.getPotensi(p.id);
			const itemVals = POTENSI_ITEM_KEYS.map((k) => (potensi?.items ? potensi.items[k] ?? '' : ''));
			const skorStr = potensi?.skor !== undefined ? potensi.skor.toString() : '';
			rows.push([asn.nip, `"${asn.nama}"`, ...itemVals, skorStr].join(','));
		}

		return rows.join('\n');
	}

	return { importBatchCsv, exportBatchCsv };
}
