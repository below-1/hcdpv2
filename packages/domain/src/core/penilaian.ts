import type { Kompetensi, PenilaianDiklat, PenilaianKompetensi, PenilaianPotensi, PenilaianSyarat, StandarDiklat, StandarKompetensi, StandarSyarat } from '../types';
import { isDiklatEmpty, isSyaratEmpty } from './standar';

export function missingRequiredItems(input: {
	bidangs: StandarKompetensi[];
	diklats: StandarDiklat[];
	syarats: StandarSyarat[];
	kompetensiRows: PenilaianKompetensi[];
	diklatRows: PenilaianDiklat[];
	syaratRows: PenilaianSyarat[];
	manajerial: Kompetensi[];
	tigaEnamNol: Kompetensi[];
	potensi: PenilaianPotensi | null;
}): string[] {
	const { bidangs, diklats, syarats, kompetensiRows, diklatRows, syaratRows, manajerial, tigaEnamNol, potensi } = input;
	const missing: string[] = [];
	for (const b of bidangs) {
		if (!kompetensiRows.some((r) => r.kategori === 'bidang' && r.kompetensiId === b.kompetensiId && r.label !== null)) {
			missing.push(`bidang:${b.kompetensiId}`);
		}
	}
	for (const m of manajerial) {
		if (!kompetensiRows.some((r) => r.kategori === 'manajerial' && r.kompetensiId === m.id && r.label !== null)) {
			missing.push(`manajerial:${m.id}`);
		}
	}
	for (const t of tigaEnamNol) {
		if (!kompetensiRows.some((r) => r.kategori === '360' && r.kompetensiId === t.id && r.label !== null)) {
			missing.push(`360:${t.id}`);
		}
	}
	for (const d of diklats) {
		if (!isDiklatEmpty(d) && !diklatRows.some((r) => r.jenis === d.jenis && r.skalaNilai !== null)) {
			missing.push(`diklat:${d.jenis}`);
		}
	}
	for (const s of syarats) {
		if (!isSyaratEmpty(s) && !syaratRows.some((r) => r.item === s.item && r.skalaNilai !== null)) {
			missing.push(`syarat:${s.item}`);
		}
	}
	if (!potensi) {
		missing.push('potensi');
	}
	return missing;
}

export function sumNilaiKonversi(rows: Array<{ nilaiKonversi: number | null }>): number {
	return rows.reduce((acc, r) => acc + (r.nilaiKonversi ?? 0), 0);
}

export function sumNilai(values: Array<number | null>): number {
	return values.reduce<number>((acc, v) => acc + (v ?? 0), 0);
}
