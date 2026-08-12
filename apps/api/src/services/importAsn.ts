import type { ASN, ASN_JabatanHistory, ImportBatch, Jabatan } from '@hcdp/domain';
import { deriveImportStatus, isValidNip, normalizeKategoriNilaiSKP, normalizePredikatKinerja } from '@hcdp/domain';
import type { ImportRowError } from '@hcdp/contract';
import type { Repositories } from '../boundary/ports';
import { matchJabatan, normalize } from './matching';

export const IMPORT_COLUMNS = [
	'nip',
	'nama',
	'pangkat',
	'golonganRuang',
	'jabatan',
	'jenisJabatan',
	'pendidikanTerakhir',
	'bidangKeilmuan',
	'unitOrganisasi',
	'diklatTeknis',
	'diklatManajerial',
	'diklatFungsional',
	'pengalamanJabatan',
	'kategoriNilaiSKP',
	'predikatKinerja'
] as const;

export function parseDelimited(text: string): { header: string[]; rows: string[][] } {
	const lines = text.split(/\r?\n/).map((l) => l.trimEnd());
	const dataLines = lines.filter((l) => l.trim().length > 0);
	if (dataLines.length === 0) return { header: [], rows: [] };
	const delimiter = dataLines[0].includes('\t') ? '\t' : ',';
	return {
		header: dataLines[0].split(delimiter),
		rows: dataLines.slice(1).map((l) => l.split(delimiter))
	};
}

function splitDiklat(value: string): string[] {
	return value
		.split(';')
		.map((s) => s.trim())
		.filter((s) => s.length > 0);
}

export interface ImportInput {
	fileNama: string;
	fileTanggal: string;
	text: string;
}

export interface ImportResult {
	batch: ImportBatch;
	errors: ImportRowError[];
	autoCreatedJabatan: Jabatan[];
}

export async function importAsn(repos: Repositories, input: ImportInput): Promise<ImportResult> {
	const { rows } = parseDelimited(input.text);
	const batchId = crypto.randomUUID();

	return repos.transaction(async (tx) => {
		const errors: ImportRowError[] = [];
		const autoCreatedJabatan: Jabatan[] = [];
		const now = new Date().toISOString();
		const jabatanByNama = new Map((await tx.jabatan.list()).map((j) => [normalize(j.nama), j]));

		let jumlahAsnBaru = 0;
		let jumlahAsnDiupdate = 0;
		let jumlahGagal = 0;
		const seenNips = new Set<string>();
		const histories: ASN_JabatanHistory[] = [];

		for (let idx = 0; idx < rows.length; idx++) {
			const line = idx + 2;
			const raw = rows[idx];
			const col = (i: number) => (raw[i] ?? '').trim();

			const nip = col(0);
			if (!isValidNip(nip)) {
				jumlahGagal++;
				errors.push({ baris: line, error: 'NIP kosong' });
				continue;
			}
			if (seenNips.has(nip)) {
				jumlahGagal++;
				errors.push({ baris: line, nip, error: 'NIP duplikat dalam file' });
				continue;
			}
			seenNips.add(nip);

			const namaJabatan = col(4);
			let jabatan: Jabatan | null = null;
			if (namaJabatan) {
				jabatan = await matchJabatan(tx.jabatan, namaJabatan, autoCreatedJabatan, jabatanByNama);
			}

			const asnInput: ASN = {
				id: crypto.randomUUID(),
				nip,
				nama: col(1),
				pangkat: col(2) || null,
				golonganRuang: col(3) || null,
				jabatanId: jabatan?.id ?? null,
				jenisJabatan: col(5) || null,
				pendidikanTerakhir: col(6) || null,
				bidangKeilmuan: col(7) || null,
				unitOrganisasi: col(8) || null,
				diklatTeknis: splitDiklat(col(9)),
				diklatManajerial: splitDiklat(col(10)),
				diklatFungsional: splitDiklat(col(11)),
				pengalamanJabatan: col(12) || null,
				kategoriNilaiSKP: normalizeKategoriNilaiSKP(col(13)),
				predikatKinerja: normalizePredikatKinerja(col(14)),
				createdAt: now,
				updatedAt: now
			};

			const existing = await tx.asn.getByNip(nip);
			if (existing) {
				if (existing.jabatanId !== asnInput.jabatanId && asnInput.jabatanId) {
					histories.push({
						id: crypto.randomUUID(),
						asnId: existing.id,
						jabatanId: asnInput.jabatanId,
						tglBerlaku: now,
						importBatchId: batchId
					});
				}
				await tx.asn.upsert({ ...asnInput, id: existing.id, createdAt: existing.createdAt });
				jumlahAsnDiupdate++;
			} else {
				await tx.asn.upsert(asnInput);
				jumlahAsnBaru++;
			}
		}

		const status: ImportBatch['status'] = deriveImportStatus(rows.length, jumlahGagal);
		const batch: ImportBatch = {
			id: batchId,
			fileNama: input.fileNama,
			fileTanggal: input.fileTanggal,
			jumlahBaris: rows.length,
			jumlahAsnBaru,
			jumlahAsnDiupdate,
			jumlahGagal,
			status
		};
		await tx.importBatch.create(batch);
		for (const history of histories) {
			await tx.asn.addJabatanHistory(history);
		}

		return { batch, errors, autoCreatedJabatan };
	});
}
